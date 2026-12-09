import { useEffect, useState } from "react";
import type { CartApi } from "../types";
import { calcSummary, type Summary } from "../utils/price";
import { useCart } from "./useCart";
import CartItemRow from "./CartItemRow";
import OrderSummary from "./OrderSummary";

export default function Cart({ api }: { api: CartApi }) {
  const cart = useCart(api);
  const [summary, setSummary] = useState<Summary>(calcSummary([], []));

  // 금액 계산이 무거워질 수 있어서 목록이 바뀔 때만 다시 계산
  useEffect(() => {
    setSummary(calcSummary(cart.items, cart.selectedIds));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.items.length, cart.selectedIds.length]);

  if (cart.loading) return <p>장바구니를 불러오는 중...</p>;

  if (cart.isError) {
    return (
      <div role="alert">
        <p>장바구니를 불러오지 못했습니다</p>
        <button onClick={cart.reload}>다시 시도</button>
      </div>
    );
  }

  if (cart.items.length === 0) return <p>장바구니가 비어 있습니다</p>;

  return (
    <main>
      <h1>장바구니</h1>
      {cart.error && <p role="alert">{cart.error}</p>}

      <label>
        <input type="checkbox" checked={cart.isAllSelected} onChange={cart.toggleAll} /> 전체 선택
      </label>

      <ul aria-label="장바구니 상품" style={{ listStyle: "none", padding: 0 }}>
        {cart.items.map((item) => (
          <CartItemRow
            key={item.id}
            item={item}
            selected={cart.selectedIds.includes(item.id)}
            onToggle={() => cart.toggleSelect(item.id)}
            onChangeQuantity={(q) => cart.changeQuantity(item.id, q)}
            onRemove={() => cart.removeItem(item.id)}
          />
        ))}
      </ul>

      <OrderSummary summary={summary} />
    </main>
  );
}
