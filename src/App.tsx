import Cart from "./cart/Cart";
import { cartApi } from "./api/cartApi";

export default function App() {
  return (
    <div style={{ maxWidth: 640, margin: "40px auto", fontFamily: "sans-serif" }}>
      <Cart api={cartApi} />
    </div>
  );
}
