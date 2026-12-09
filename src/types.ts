export type CartItem = {
  id: string;
  name: string;
  /** 정가 */
  price: number;
  /** 판매가 (상품 할인이 적용된 가격) */
  salePrice: number;
  quantity: number;
  /** 재고. 수량은 1 ~ stock 사이여야 한다 */
  stock: number;
};

export type CouponType = "fixed" | "rate";

export type Coupon = {
  code: string;
  name: string;
  /** fixed: value 원 할인, rate: value % 할인 */
  type: CouponType;
  value: number;
  /** rate 쿠폰의 최대 할인 금액 */
  maxDiscount?: number;
  /** 이 금액(쿠폰 적용 전 판매가 합계) 이상일 때만 사용 가능 */
  minOrderAmount?: number;
};

export type CartApi = {
  fetchCart: () => Promise<CartItem[]>;
  /** 성공하면 서버에 반영된 상품을 돌려준다 */
  updateQuantity: (itemId: string, quantity: number) => Promise<CartItem>;
  removeItem: (itemId: string) => Promise<void>;
  /** 유효한 코드면 쿠폰 정보, 아니면 reject */
  validateCoupon: (code: string) => Promise<Coupon>;
};
