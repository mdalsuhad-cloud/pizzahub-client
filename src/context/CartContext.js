
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "pizzahub-cart-v1";

function getId(value) {
  if (!value) return "";

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (typeof value === "object") {
    return String(
      value._id ||
      value.id ||
      value.$oid ||
      value.toString?.() ||
      ""
    );
  }

  return "";
}

function getVendorId(pizza) {
  return getId(
    pizza?.vendorId ||
    pizza?.vendor ||
    pizza?.userId
  );
}

function normalizePizza(pizza) {
  return {
    _id: getId(pizza?._id || pizza?.id),
    itemName: pizza?.itemName || pizza?.name || "Pizza",
    price: Number(pizza?.price),
    image:
      pizza?.images?.[0] ||
      pizza?.image ||
      "/images/pizza-placeholder.png",
    category: pizza?.category || "",
    location: pizza?.location || "",
    vendorId: getVendorId(pizza),
    quantity: 1,
  };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  const itemsRef = useRef([]);

  const commitItems = useCallback((updater) => {
    const current = itemsRef.current;

    const next =
      typeof updater === "function"
        ? updater(current)
        : updater;

    itemsRef.current = next;
    setItems(next);
  }, []);

  // Load cart from localStorage.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          const validItems = parsed.filter((item) => {
            return (
              item &&
              item._id &&
              Number.isFinite(Number(item.price)) &&
              Number(item.price) > 0 &&
              Number.isInteger(Number(item.quantity)) &&
              Number(item.quantity) >= 1 &&
              Number(item.quantity) <= 20
            );
          });

          itemsRef.current = validItems;
          setItems(validItems);
        }
      }
    } catch (error) {
      console.error("Cart loading error:", error);
      itemsRef.current = [];
      setItems([]);
    } finally {
      setReady(true);
    }
  }, []);

  // Save cart.
  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(items)
      );
    } catch (error) {
      console.error("Cart saving error:", error);
    }
  }, [items, ready]);

  // Add to cart.
  const addToCart = useCallback(
    (pizza, quantity = 1) => {
      const normalized = normalizePizza(pizza);

      if (!normalized._id) {
        return {
          success: false,
          message: "Pizza ID is missing. Please refresh the menu.",
        };
      }

      if (
        !Number.isFinite(normalized.price) ||
        normalized.price <= 0
      ) {
        return {
          success: false,
          message: "Invalid pizza price.",
        };
      }

      // Vendor ID must be available for safe checkout.
      if (!normalized.vendorId) {
        return {
          success: false,
          message: "Vendor information is missing. Please contact support.",
        };
      }

      const qty = Math.max(
        1,
        Math.min(20, Math.floor(Number(quantity) || 1))
      );

      const currentItems = itemsRef.current;

      const existingVendor = currentItems[0]?.vendorId;

      if (
        existingVendor &&
        existingVendor !== normalized.vendorId
      ) {
        return {
          success: false,
          message:
            "Your cart contains pizzas from another vendor. Please complete or clear your current cart first.",
        };
      }

      const existing = currentItems.find(
        (item) => item._id === normalized._id
      );

      if (existing) {
        commitItems((current) =>
          current.map((item) =>
            item._id === normalized._id
              ? {
                  ...item,
                  quantity: Math.min(
                    20,
                    item.quantity + qty
                  ),
                }
              : item
          )
        );
      } else {
        commitItems((current) => [
          ...current,
          {
            ...normalized,
            quantity: qty,
          },
        ]);
      }

      return {
        success: true,
        message: `${normalized.itemName} added to cart successfully!`,
      };
    },
    [commitItems]
  );

  // Update quantity.
  const updateQuantity = useCallback(
    (id, quantity) => {
      const qty = Math.floor(Number(quantity));

      if (!Number.isFinite(qty)) return;

      if (qty < 1) {
        commitItems((current) =>
          current.filter((item) => item._id !== id)
        );
        return;
      }

      commitItems((current) =>
        current.map((item) =>
          item._id === id
            ? {
                ...item,
                quantity: Math.min(20, qty),
              }
            : item
        )
      );
    },
    [commitItems]
  );

  // Remove item.
  const removeFromCart = useCallback(
    (id) => {
      commitItems((current) =>
        current.filter((item) => item._id !== id)
      );
    },
    [commitItems]
  );

  // Clear cart.
  const clearCart = useCallback(() => {
    commitItems([]);
  }, [commitItems]);

  const cartCount = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + Number(item.quantity || 0),
        0
      ),
    [items]
  );

  const cartTotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          Number(item.price || 0) *
            Number(item.quantity || 0),
        0
      ),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      ready,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      cartCount,
      cartTotal,
    }),
    [
      items,
      ready,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      cartCount,
      cartTotal,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}
