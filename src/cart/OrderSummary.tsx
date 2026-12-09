import { formatPrice, type Summary } from "../utils/price";

export default function OrderSummary({ summary }: { summary: Summary }) {
  return (
    <section aria-label="주문 요약" style={{ marginTop: 24, padding: 16, background: "#f7f7f7" }}>
      <h2 style={{ marginTop: 0 }}>주문 요약</h2>
      <dl style={{ display: "grid", gridTemplateColumns: "1fr auto", rowGap: 8 }}>
        <dt>상품 금액</dt>
        <dd aria-label="상품 금액">{formatPrice(summary.listPrice)}</dd>
        <dt>상품 할인</dt>
        <dd aria-label="상품 할인">
          {summary.productDiscount > 0 ? "-" + formatPrice(summary.productDiscount) : formatPrice(0)}
        </dd>
        <dt>배송비</dt>
        <dd aria-label="배송비">{formatPrice(summary.shippingFee)}</dd>
        <dt>
          <strong>결제 예정 금액</strong>
        </dt>
        <dd aria-label="결제 예정 금액">
          <strong>{formatPrice(summary.total)}</strong>
        </dd>
      </dl>
    </section>
  );
}
