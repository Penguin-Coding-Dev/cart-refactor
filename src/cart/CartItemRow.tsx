import type { CartItem } from "../types";
import { formatPrice } from "../utils/price";

type Props = {
  item: CartItem;
  selected: boolean;
  onToggle: () => void;
  onChangeQuantity: (quantity: number) => void;
  onRemove: () => void;
};

export default function CartItemRow({ item, selected, onToggle, onChangeQuantity, onRemove }: Props) {
  return (
    <li style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 0", borderBottom: "1px solid #eee" }}>
      <input type="checkbox" aria-label={`${item.name} 선택`} checked={selected} onChange={onToggle} />
      <div style={{ flex: 1 }}>
        <div>{item.name}</div>
        <div>
          {item.price !== item.salePrice && (
            <s style={{ color: "#999", marginRight: 6 }}>{formatPrice(item.price)}</s>
          )}
          <strong>{formatPrice(item.salePrice)}</strong>
        </div>
      </div>
      <button aria-label={`${item.name} 수량 줄이기`} onClick={() => onChangeQuantity(item.quantity - 1)}>
        -
      </button>
      <span aria-label={`${item.name} 수량`}>{item.quantity}</span>
      <button aria-label={`${item.name} 수량 늘리기`} onClick={() => onChangeQuantity(item.quantity + 1)}>
        +
      </button>
      <button aria-label={`${item.name} 삭제`} onClick={onRemove}>
        삭제
      </button>
    </li>
  );
}
