import { useEffect, useState } from "react";
import type { CartApi, CartItem } from "../types";

export function useCart(api: CartApi) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setIsError(false);
    try {
      const data = await api.fetchCart();
      setItems(data);
      setSelectedIds(data.map((item) => item.id));
    } catch (e) {
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeQuantity = async (id: string, quantity: number) => {
    setError("");
    // 응답 기다리지 않고 바로 반영
    setItems(items.map((item) => (item.id === id ? { ...item, quantity } : item)));
    try {
      const updated = await api.updateQuantity(id, quantity);
      setItems(items.map((item) => (item.id === id ? updated : item)));
    } catch (e) {
      setError("수량을 변경하지 못했습니다");
    }
  };

  const removeItem = async (id: string) => {
    setError("");
    try {
      await api.removeItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (e) {
      setError("상품을 삭제하지 못했습니다");
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const isAllSelected = selectedIds.length === items.length;

  const toggleAll = () => {
    if (isAllSelected) setSelectedIds([]);
    else setSelectedIds(items.map((item) => item.id));
  };

  return {
    items,
    selectedIds,
    loading,
    isError,
    error,
    isAllSelected,
    reload: load,
    changeQuantity,
    removeItem,
    toggleSelect,
    toggleAll,
  };
}
