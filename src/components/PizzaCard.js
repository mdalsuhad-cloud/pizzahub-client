
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Eye,
  Plus,
  Minus,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useCart } from "../context/CartContext";

export default function PizzaCard({ pizza }) {
  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const pizzaId = pizza?._id || pizza?.id;
  const pizzaName = pizza?.itemName || pizza?.name || "Pizza";

  const placeholderImage = "/images/pizza-placeholder.svg";

  const pizzaImage =
    pizza?.images?.[0] ||
    pizza?.image ||
    placeholderImage;

  const price = Number(pizza?.price || 0);

  const handleAddToCart = () => {
    setMessage("");

    if (!pizza) {
      setMessage("Pizza information is unavailable.");
      setMessageType("error");
      return;
    }

    const result = addToCart(pizza, quantity);

    setMessage(result.message);
    setMessageType(result.success ? "success" : "error");

    if (result.success) {
      setQuantity(1);
    }
  };

  return (
    <article className="pizza-card">
      <img
        src={pizzaImage}
        alt={pizzaName}
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = placeholderImage;
        }}
      />

      <div className="pizza-body">
        <div className="pizza-meta">
          <span>{pizza?.category || "Pizza"}</span>
          <span>{pizza?.tag || ""}</span>
        </div>

        <h3>{pizzaName}</h3>

        <p>
          {pizza?.description ||
            "Freshly prepared delicious pizza."}
        </p>

        <div className="pizza-meta">
          <span>
            <span aria-hidden="true">⌖</span>{" "}
            {pizza?.location || "Location unavailable"}
          </span>
        </div>

        <div className="price-row">
          <span className="price">
            ৳{price.toLocaleString("en-BD")}
          </span>
        </div>

        <div className="cart-add-actions">
          <div className="quantity-control">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() =>
                setQuantity((current) =>
                  Math.max(1, current - 1)
                )
              }
              disabled={quantity <= 1}
            >
              <Minus size={14} />
            </button>

            <strong>{quantity}</strong>

            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() =>
                setQuantity((current) =>
                  Math.min(20, current + 1)
                )
              }
              disabled={quantity >= 20}
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            type="button"
            className="btn"
            onClick={handleAddToCart}
            disabled={!pizzaId || price <= 0}
          >
            <ShoppingCart size={17} />
            Add to Cart
          </button>
        </div>

        {message && (
          <div
            className={`notice ${
              messageType === "success" ? "success" : "error"
            }`}
            role="status"
          >
            {messageType === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}

            <span>{message}</span>
          </div>
        )}

        {pizzaId && (
          <Link
            className="btn btn-light"
            href={`/menu/${pizzaId}`}
            style={{
              width: "100%",
              marginTop: 10,
            }}
          >
            <Eye size={17} />
            View Details
          </Link>
        )}
      </div>
    </article>
  );
}
