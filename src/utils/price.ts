import type { CartItem } from "../types";

export const formatPrice = (n: number) => n.toLocaleString("ko-KR") + "원";

export type Summary = {
  listPrice: number;
  productDiscount: number;
  shippingFee: number;
  total: number;
};

// TODO: 배송비 정책 상수로 빼기
export function calcSummary(items: CartItem[], selectedIds: string[]): Summary {
  const selected = items.filter((item) => selectedIds.includes(item.id));

  let listPrice = 0;
  let saleTotal = 0;
  selected.forEach((item) => {
    listPrice += item.price * item.quantity;
    saleTotal += item.salePrice * item.quantity;
  });

  const shippingFee = listPrice >= 30000 ? 0 : 3000;

  return {
    listPrice,
    productDiscount: listPrice - saleTotal,
    shippingFee,
    total: saleTotal + shippingFee,
  };
}
