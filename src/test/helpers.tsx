/* 테스트 헬퍼 (수정하지 마세요) */
import { act, fireEvent, render, screen } from "@testing-library/react";
import Cart from "../cart/Cart";
import type { CartApi, CartItem, Coupon } from "../types";

/** 테스트에서 원하는 시점에 resolve / reject 할 수 있는 Promise */
export function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
export type Deferred<T> = ReturnType<typeof deferred<T>>;

/** 호출될 때마다 새 deferred 를 만들어 돌려주는 API mock */
export function createApi() {
  const fetchCalls: Deferred<CartItem[]>[] = [];
  const updateCalls: Deferred<CartItem>[] = [];
  const removeCalls: Deferred<void>[] = [];
  const couponCalls: Deferred<Coupon>[] = [];
  const make =
    <T,>(list: Deferred<T>[]) =>
    () => {
      const d = deferred<T>();
      list.push(d);
      return d.promise;
    };
  const api = {
    fetchCart: vi.fn<CartApi["fetchCart"]>(make(fetchCalls)),
    updateQuantity: vi.fn<CartApi["updateQuantity"]>(make(updateCalls)),
    removeItem: vi.fn<CartApi["removeItem"]>(make(removeCalls)),
    validateCoupon: vi.fn<CartApi["validateCoupon"]>(make(couponCalls)),
  };
  return { api, fetchCalls, updateCalls, removeCalls, couponCalls };
}

export const item = (overrides: Partial<CartItem> & Pick<CartItem, "id" | "name">): CartItem => ({
  price: 10000,
  salePrice: 10000,
  quantity: 1,
  stock: 10,
  ...overrides,
});

/** 기본 장바구니: 판매가 합계 23,000원 (정가 28,000원) → 배송비 3,000원 */
export const KEYBOARD = item({ id: "kb", name: "무선 키보드", price: 20000, salePrice: 15000, quantity: 1, stock: 3 });
export const PAD = item({ id: "pad", name: "마우스 패드", price: 8000, salePrice: 8000, quantity: 1, stock: 5 });

/** 렌더 후 장바구니 응답까지 받은 상태로 만든다 */
export async function renderCart(items: CartItem[] = [KEYBOARD, PAD]) {
  const mock = createApi();
  render(<Cart api={mock.api} />);
  await resolve(mock.fetchCalls[0], items.map((i) => ({ ...i })));
  return mock;
}

export async function resolve<T>(d: Deferred<T>, value: T) {
  await act(async () => {
    d.resolve(value);
  });
}

export async function reject<T>(d: Deferred<T>) {
  await act(async () => {
    d.reject(new Error("서버 오류"));
  });
}

export const click = (el: HTMLElement) => fireEvent.click(el);
export const qty = (name: string) => screen.getByLabelText(`${name} 수량`);
export const plus = (name: string) => screen.getByRole("button", { name: `${name} 수량 늘리기` });
export const minus = (name: string) => screen.getByRole("button", { name: `${name} 수량 줄이기` });
/** 주문 요약의 금액 텍스트 (예: "26,000원", "-3,000원") */
export const money = (label: string) => screen.getByLabelText(label).textContent?.trim();
export const alerts = () => screen.queryAllByRole("alert").map((el) => el.textContent ?? "");

export function applyCoupon(code: string) {
  fireEvent.change(screen.getByLabelText("쿠폰 코드"), { target: { value: code } });
  fireEvent.click(screen.getByRole("button", { name: "적용" }));
}

export const appliedCoupons = () => screen.queryByRole("list", { name: "적용된 쿠폰" });
