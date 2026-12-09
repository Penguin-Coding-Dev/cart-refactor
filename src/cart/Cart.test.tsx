import { screen, within } from "@testing-library/react";
import type { Coupon } from "../types";
import {
  KEYBOARD,
  PAD,
  alerts,
  money,
  appliedCoupons,
  applyCoupon,
  click,
  createApi,
  item,
  minus,
  plus,
  qty,
  reject,
  renderCart,
  resolve,
} from "../test/helpers";
import { render } from "@testing-library/react";
import Cart from "./Cart";

/* ------------------------------------------------------------------ */
/* 0단계: 기존 동작 (이미 통과합니다. 고치다가 깨뜨리지 마세요)            */
/* ------------------------------------------------------------------ */
describe("0단계: 기존 동작", () => {
  test("불러오는 동안 로딩을 보여주고, 상품 이름과 가격을 그린다", async () => {
    const mock = createApi();
    render(<Cart api={mock.api} />);
    expect(screen.getByText("장바구니를 불러오는 중...")).toBeInTheDocument();
    expect(mock.api.fetchCart).toHaveBeenCalledTimes(1);

    await resolve(mock.fetchCalls[0], [KEYBOARD, PAD]);
    const list = screen.getByRole("list", { name: "장바구니 상품" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(within(list).getByText("무선 키보드")).toBeInTheDocument();
    expect(within(list).getByText("20,000원")).toBeInTheDocument(); // 정가
    expect(within(list).getByText("15,000원")).toBeInTheDocument(); // 판매가
  });

  test("불러오기 실패 시 다시 시도할 수 있다", async () => {
    const mock = createApi();
    render(<Cart api={mock.api} />);
    await reject(mock.fetchCalls[0]);
    expect(screen.getByRole("alert")).toHaveTextContent("장바구니를 불러오지 못했습니다");

    click(screen.getByRole("button", { name: "다시 시도" }));
    expect(mock.api.fetchCart).toHaveBeenCalledTimes(2);
    await resolve(mock.fetchCalls[1], [KEYBOARD]);
    expect(screen.getByText("무선 키보드")).toBeInTheDocument();
  });

  test("빈 장바구니", async () => {
    await renderCart([]);
    expect(screen.getByText("장바구니가 비어 있습니다")).toBeInTheDocument();
  });

  test("처음에는 모두 선택되어 있고 주문 요약을 보여준다", async () => {
    await renderCart();
    expect(screen.getByRole("checkbox", { name: "전체 선택" })).toBeChecked();
    expect(money("상품 금액")).toBe("28,000원");
    expect(money("상품 할인")).toBe("-5,000원");
    expect(money("배송비")).toBe("3,000원");
    expect(money("결제 예정 금액")).toBe("26,000원");
  });

  test("선택을 해제하면 금액에서 빠지고, 전체 선택으로 다시 모두 선택된다", async () => {
    await renderCart();
    click(screen.getByRole("checkbox", { name: "마우스 패드 선택" }));
    expect(screen.getByRole("checkbox", { name: "전체 선택" })).not.toBeChecked();
    expect(money("결제 예정 금액")).toBe("18,000원");

    click(screen.getByRole("checkbox", { name: "전체 선택" }));
    expect(screen.getByRole("checkbox", { name: "마우스 패드 선택" })).toBeChecked();
    expect(money("결제 예정 금액")).toBe("26,000원");
  });

  test("판매가 합계가 정확히 30,000원이면 무료배송", async () => {
    await renderCart([item({ id: "a", name: "모니터 받침대", price: 30000, salePrice: 30000 })]);
    expect(money("배송비")).toBe("0원");
    expect(money("결제 예정 금액")).toBe("30,000원");
  });

  test("수량을 늘리면 바로 화면에 반영하고 서버에 요청한다", async () => {
    const mock = await renderCart();
    click(plus("무선 키보드"));
    expect(qty("무선 키보드")).toHaveTextContent(/^2$/);
    expect(mock.api.updateQuantity).toHaveBeenCalledWith("kb", 2);
  });

  test("삭제에 성공하면 목록에서 빠지고, 실패하면 알린다", async () => {
    const mock = await renderCart();
    click(screen.getByRole("button", { name: "마우스 패드 삭제" }));
    expect(mock.api.removeItem).toHaveBeenCalledWith("pad");
    await reject(mock.removeCalls[0]);
    expect(alerts().join()).toContain("상품을 삭제하지 못했습니다");
    expect(screen.getByText("마우스 패드")).toBeInTheDocument();

    click(screen.getByRole("button", { name: "마우스 패드 삭제" }));
    await resolve(mock.removeCalls[1], undefined);
    expect(screen.queryByText("마우스 패드")).not.toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/* 1단계: 금액·선택 버그                                                 */
/* ------------------------------------------------------------------ */
describe("1단계: 금액·선택 버그", () => {
  test("수량을 바꾸면 주문 요약 금액도 바로 바뀐다", async () => {
    await renderCart();
    click(plus("마우스 패드"));
    expect(money("상품 금액")).toBe("36,000원");
    expect(money("결제 예정 금액")).toBe("31,000원"); // 15,000 + 16,000, 무료배송
  });

  test("무료배송 기준은 정가가 아니라 판매가 합계 30,000원 이상이다", async () => {
    // 정가 합계 32,000원, 판매가 합계 24,000원
    await renderCart([item({ id: "a", name: "헤드셋", price: 32000, salePrice: 24000 })]);
    expect(money("배송비")).toBe("3,000원");
    expect(money("결제 예정 금액")).toBe("27,000원");
  });

  test("선택한 상품이 없으면 배송비와 결제 예정 금액은 0원이다", async () => {
    await renderCart();
    click(screen.getByRole("checkbox", { name: "전체 선택" }));
    expect(money("배송비")).toBe("0원");
    expect(money("결제 예정 금액")).toBe("0원");
  });

  test("선택된 상품을 삭제해도 전체 선택 체크가 유지된다", async () => {
    const mock = await renderCart();
    click(screen.getByRole("button", { name: "마우스 패드 삭제" }));
    await resolve(mock.removeCalls[0], undefined);
    expect(screen.getByRole("checkbox", { name: "전체 선택" })).toBeChecked();
  });
});

/* ------------------------------------------------------------------ */
/* 2단계: 수량 변경 안정성                                               */
/* ------------------------------------------------------------------ */
describe("2단계: 수량 변경 안정성", () => {
  test("수량은 1 ~ 재고 사이에서만 바꿀 수 있다", async () => {
    const mock = await renderCart([item({ id: "a", name: "헤드셋", quantity: 1, stock: 2 })]);
    expect(minus("헤드셋")).toBeDisabled();
    click(plus("헤드셋"));
    await resolve(mock.updateCalls[0], item({ id: "a", name: "헤드셋", quantity: 2, stock: 2 }));
    expect(plus("헤드셋")).toBeDisabled();
    expect(minus("헤드셋")).toBeEnabled();
  });

  test("수량 변경이 실패하면 원래 수량과 금액으로 되돌리고 알린다", async () => {
    const mock = await renderCart();
    click(plus("무선 키보드"));
    expect(qty("무선 키보드")).toHaveTextContent(/^2$/);
    await reject(mock.updateCalls[0]);
    expect(qty("무선 키보드")).toHaveTextContent(/^1$/);
    expect(money("결제 예정 금액")).toBe("26,000원");
    expect(alerts().join()).toContain("수량을 변경하지 못했습니다");
  });

  test("다른 상품의 응답이 도착해도 방금 바꾼 상품 수량이 되돌아가지 않는다", async () => {
    const mock = await renderCart();
    click(plus("무선 키보드")); // 요청 A
    click(plus("마우스 패드")); // 요청 B
    await resolve(mock.updateCalls[0], { ...KEYBOARD, quantity: 2 });
    expect(qty("무선 키보드")).toHaveTextContent(/^2$/);
    expect(qty("마우스 패드")).toHaveTextContent(/^2$/);
    await resolve(mock.updateCalls[1], { ...PAD, quantity: 2 });
    expect(qty("무선 키보드")).toHaveTextContent(/^2$/);
    expect(qty("마우스 패드")).toHaveTextContent(/^2$/);
  });

  test("같은 상품을 연속으로 바꿀 때 늦게 도착한 이전 응답이 최신 수량을 덮지 않는다", async () => {
    const mock = await renderCart();
    click(plus("마우스 패드")); // 2
    click(plus("마우스 패드")); // 3
    expect(mock.api.updateQuantity).toHaveBeenNthCalledWith(1, "pad", 2);
    expect(mock.api.updateQuantity).toHaveBeenNthCalledWith(2, "pad", 3);
    await resolve(mock.updateCalls[1], { ...PAD, quantity: 3 });
    await resolve(mock.updateCalls[0], { ...PAD, quantity: 2 });
    expect(qty("마우스 패드")).toHaveTextContent(/^3$/);
  });

  test("뒤에 보낸 요청이 남아 있으면, 앞선 요청의 실패는 화면을 바꾸지 않는다", async () => {
    const mock = await renderCart();
    click(plus("마우스 패드")); // 2
    click(plus("마우스 패드")); // 3
    await reject(mock.updateCalls[0]);
    expect(qty("마우스 패드")).toHaveTextContent(/^3$/);
    expect(alerts().join()).not.toContain("수량을 변경하지 못했습니다");
    await resolve(mock.updateCalls[1], { ...PAD, quantity: 3 });
    expect(qty("마우스 패드")).toHaveTextContent(/^3$/);
  });

  test("마지막 요청이 실패하면 서버에 마지막으로 반영된 수량으로 되돌린다", async () => {
    const mock = await renderCart();
    click(plus("마우스 패드")); // 2
    await resolve(mock.updateCalls[0], { ...PAD, quantity: 2 });
    click(plus("마우스 패드")); // 3
    click(plus("마우스 패드")); // 4
    await resolve(mock.updateCalls[1], { ...PAD, quantity: 3 });
    expect(qty("마우스 패드")).toHaveTextContent(/^4$/);
    await reject(mock.updateCalls[2]);
    expect(qty("마우스 패드")).toHaveTextContent(/^3$/);
    expect(alerts().join()).toContain("수량을 변경하지 못했습니다");
  });
});

/* ------------------------------------------------------------------ */
/* 3단계: 쿠폰 기능 추가                                                 */
/* ------------------------------------------------------------------ */
const WELCOME: Coupon = { code: "WELCOME", name: "웰컴 3천원 할인", type: "fixed", value: 3000 };
const THANKS: Coupon = { code: "THANKS", name: "감사 2천원 할인", type: "fixed", value: 2000 };
const SAVE10: Coupon = { code: "SAVE10", name: "10% 할인", type: "rate", value: 10, maxDiscount: 5000 };

describe("3단계: 쿠폰", () => {
  test("정액 쿠폰을 적용하면 쿠폰 할인과 결제 예정 금액에 반영된다", async () => {
    const mock = await renderCart();
    applyCoupon("  WELCOME ");
    expect(mock.api.validateCoupon).toHaveBeenCalledWith("WELCOME");
    await resolve(mock.couponCalls[0], WELCOME);

    expect(within(appliedCoupons()!).getByText("웰컴 3천원 할인")).toBeInTheDocument();
    expect(money("쿠폰 할인")).toBe("-3,000원");
    expect(money("결제 예정 금액")).toBe("23,000원"); // 23,000 - 3,000 + 3,000
  });

  test("정률 쿠폰은 판매가 합계에 비율을 곱하고(원 단위 버림) 최대 할인 금액을 넘지 않는다", async () => {
    const mock = await renderCart([item({ id: "a", name: "헤드셋", price: 23456, salePrice: 23456 })]);
    applyCoupon("SAVE10");
    await resolve(mock.couponCalls[0], SAVE10);
    expect(money("쿠폰 할인")).toBe("-2,345원");
    expect(money("결제 예정 금액")).toBe("24,111원"); // 23,456 - 2,345 + 3,000

    click(plus("헤드셋")); // 46,912원 → 10% 는 4,691원
    click(plus("헤드셋")); // 70,368원 → 10% 는 7,036원 → 최대 5,000원
    expect(money("쿠폰 할인")).toBe("-5,000원");
  });

  test("상품 선택이나 수량이 바뀌면 쿠폰 할인도 다시 계산된다", async () => {
    const mock = await renderCart();
    applyCoupon("SAVE10");
    await resolve(mock.couponCalls[0], SAVE10);
    expect(money("쿠폰 할인")).toBe("-2,300원");

    click(screen.getByRole("checkbox", { name: "무선 키보드 선택" }));
    expect(money("쿠폰 할인")).toBe("-800원");

    click(plus("마우스 패드"));
    expect(money("쿠폰 할인")).toBe("-1,600원");
  });

  test("유효하지 않은 쿠폰이면 알리고, 이미 적용된 쿠폰은 유지한다", async () => {
    const mock = await renderCart();
    applyCoupon("WELCOME");
    await resolve(mock.couponCalls[0], WELCOME);
    applyCoupon("NOPE");
    await reject(mock.couponCalls[1]);

    expect(alerts().join()).toContain("유효하지 않은 쿠폰입니다");
    expect(within(appliedCoupons()!).getByText("웰컴 3천원 할인")).toBeInTheDocument();
    expect(money("쿠폰 할인")).toBe("-3,000원");
  });

  test("다른 정액 쿠폰을 적용하면 기존 쿠폰을 대체한다", async () => {
    const mock = await renderCart();
    applyCoupon("WELCOME");
    await resolve(mock.couponCalls[0], WELCOME);
    applyCoupon("THANKS");
    await resolve(mock.couponCalls[1], THANKS);

    const list = appliedCoupons()!;
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);
    expect(within(list).getByText("감사 2천원 할인")).toBeInTheDocument();
    expect(money("쿠폰 할인")).toBe("-2,000원");
  });

  test("쿠폰을 취소하면 할인이 사라진다", async () => {
    const mock = await renderCart();
    applyCoupon("WELCOME");
    await resolve(mock.couponCalls[0], WELCOME);
    click(screen.getByRole("button", { name: "웰컴 3천원 할인 쿠폰 취소" }));

    expect(screen.queryByText("웰컴 3천원 할인")).not.toBeInTheDocument();
    expect(money("쿠폰 할인")).toBe("0원");
    expect(money("결제 예정 금액")).toBe("26,000원");
  });

  test("쿠폰 확인 중에 다른 쿠폰을 적용하면 마지막에 적용한 쿠폰만 반영된다", async () => {
    const mock = await renderCart();
    applyCoupon("WELCOME"); // 느린 응답
    applyCoupon("THANKS");
    await resolve(mock.couponCalls[1], THANKS);
    await resolve(mock.couponCalls[0], WELCOME);

    const list = appliedCoupons()!;
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);
    expect(within(list).getByText("감사 2천원 할인")).toBeInTheDocument();
    expect(money("쿠폰 할인")).toBe("-2,000원");
  });
});
