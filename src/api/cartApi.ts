import type { CartApi, CartItem, Coupon } from "../types";

/**
 * 가짜 장바구니 API (브라우저 확인용)
 * - 응답 지연 300 ~ 1500ms (요청마다 달라서 응답 순서가 뒤바뀔 수 있음)
 * - 수량 변경은 20% 확률로 실패
 */
let items: CartItem[] = [
  { id: "kb", name: "무선 키보드", price: 59000, salePrice: 49000, quantity: 1, stock: 5 },
  { id: "pad", name: "마우스 패드", price: 12000, salePrice: 12000, quantity: 2, stock: 10 },
  { id: "cable", name: "USB-C 케이블", price: 9900, salePrice: 7900, quantity: 1, stock: 3 },
];

const COUPONS: Coupon[] = [
  { code: "WELCOME", name: "웰컴 3천원 할인", type: "fixed", value: 3000 },
  { code: "SAVE10", name: "10% 할인 (최대 5천원)", type: "rate", value: 10, maxDiscount: 5000 },
  { code: "BIG5000", name: "5만원 이상 5천원 할인", type: "fixed", value: 5000, minOrderAmount: 50000 },
];

const wait = () => new Promise((r) => setTimeout(r, 300 + Math.random() * 1200));

export const cartApi: CartApi = {
  async fetchCart() {
    await wait();
    return items.map((i) => ({ ...i }));
  },
  async updateQuantity(itemId, quantity) {
    await wait();
    if (Math.random() < 0.2) throw new Error("서버 오류");
    const item = items.find((i) => i.id === itemId);
    if (!item) throw new Error("없는 상품");
    if (quantity < 1 || quantity > item.stock) throw new Error("수량 범위 오류");
    items = items.map((i) => (i.id === itemId ? { ...i, quantity } : i));
    return { ...item, quantity };
  },
  async removeItem(itemId) {
    await wait();
    items = items.filter((i) => i.id !== itemId);
  },
  async validateCoupon(code) {
    await wait();
    const coupon = COUPONS.find((c) => c.code === code.toUpperCase());
    if (!coupon) throw new Error("유효하지 않은 쿠폰");
    return { ...coupon };
  },
};
