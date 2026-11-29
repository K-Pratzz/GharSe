import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

// Cart holds [{ meal, quantity }]. One order can only contain meals from a single home cook.
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('gharse_cart')) || []; } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('gharse_cart', JSON.stringify(items));
  }, [items]);

  const add = (meal) => {
    const cookId = meal.cook?._id || meal.cook;
    const currentCook = items[0] && (items[0].meal.cook?._id || items[0].meal.cook);
    if (currentCook && currentCook !== cookId) {
      if (!window.confirm('Your cart has meals from another cook. Start a new cart with this meal?')) return;
      setItems([{ meal, quantity: 1 }]);
      return;
    }
    setItems((prev) => {
      const found = prev.find((i) => i.meal._id === meal._id);
      if (found) {
        return prev.map((i) =>
          i.meal._id === meal._id ? { ...i, quantity: Math.min(i.quantity + 1, meal.quantityAvailable) } : i
        );
      }
      return [...prev, { meal, quantity: 1 }];
    });
  };

  const setQty = (id, quantity) =>
    setItems((prev) =>
      prev.map((i) => (i.meal._id === id ? { ...i, quantity: Math.max(1, Math.min(quantity, i.meal.quantityAvailable)) } : i))
    );
  const remove = (id) => setItems((prev) => prev.filter((i) => i.meal._id !== id));
  const clear = () => setItems([]);

  const total = items.reduce((s, i) => s + i.meal.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, total, count }}>
      {children}
    </CartContext.Provider>
  );
}
