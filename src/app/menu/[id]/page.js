
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "../../../lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function Details() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [pizza, setPizza] = useState(null);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const minDate = [
    tomorrow.getFullYear(),
    String(tomorrow.getMonth() + 1).padStart(2, "0"),
    String(tomorrow.getDate()).padStart(2, "0"),
  ].join("-");

  // Load pizza from MongoDB
  useEffect(() => {
    let active = true;

    async function loadPizza() {
      try {
        setLoading(true);
        setError("");
        setPizza(null);

        if (!id || !/^[0-9a-fA-F]{24}$/.test(String(id))) {
          throw new Error("Invalid item ID. Please open a pizza from the database menu.");
        }

        const response = await fetch(
          `${API_URL}/api/menu/${encodeURIComponent(id)}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Pizza not found.");
        }

        if (active) {
          setPizza(result.data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load pizza.");
          setPizza(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPizza();

    return () => {
      active = false;
    };
  }, [id]);

  // Submit customer order
  async function handleOrder(e) {
    e.preventDefault();
    setError("");

    if (!user) {
      router.push("/login");
      return;
    }

    if (user.role !== "customer") {
      setError("Only customer accounts can place orders.");
      return;
    }

    if (!pizza?._id || String(pizza._id) !== String(id)) {
      setError("Invalid pizza ID. Please reload the menu.");
      return;
    }

    if (!/^[0-9a-fA-F]{24}$/.test(String(pizza._id))) {
      setError("Invalid MongoDB item ID.");
      return;
    }

    if (!deliveryDate || !deliveryAddress.trim()) {
      setError("Please enter delivery date and address.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          itemId: String(pizza._id),
          deliveryDate,
          deliveryAddress: deliveryAddress.trim(),
          message: message.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not place order.");
      }

      setSuccess(result.data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || isPending) {
    return (
      <main className="container section">
        <div className="panel">Loading pizza details...</div>
      </main>
    );
  }

  if (!pizza) {
    return (
      <main className="container section">
        <div className="panel">
          <h2>Pizza not found</h2>
          <p className="muted">{error}</p>

          <Link className="btn" href="/menu">
            Back to Menu
          </Link>
        </div>
      </main>
    );
  }

  // Support both possible field naming conventions
  const pizzaName = pizza.name || pizza.itemName || "Pizza";
  const pizzaImage =
    pizza.image ||
    pizza.images?.[0] ||
    "";

  return (
    <main className="container section">
      <div className="detail">
        {pizzaImage && (
          <img src={pizzaImage} alt={pizzaName} />
        )}

        <div>
          <div className="eyebrow">{pizza.category}</div>

          <h1 className="section-title">{pizzaName}</h1>

          <p className="muted" style={{ lineHeight: 1.8 }}>
            {pizza.description}
          </p>

          <h2
            className="price"
            style={{ fontSize: 30, margin: "25px 0" }}
          >
            ৳{pizza.price}
          </h2>

          <div className="panel">
            <b>Restaurant location</b>
            <p className="muted">{pizza.location || "Not specified"}</p>

            {success ? (
              <div style={{ marginTop: 20 }}>
                <h3>Order submitted successfully!</h3>

                <p>Your order is pending restaurant approval.</p>

                <p>
                  Order ID:{" "}
                  <strong>{String(success._id || success.insertedId || "")}</strong>
                </p>

                <Link className="btn" href="/dashboard">
                  Go to Dashboard
                </Link>
              </div>
            ) : !user ? (
              <div style={{ marginTop: 20 }}>
                <p>Please sign in to order.</p>

                <Link className="btn" href="/login">
                  Sign in to order
                </Link>
              </div>
            ) : user.role !== "customer" ? (
              <p>Only customer accounts can place orders.</p>
            ) : (
              <form
                onSubmit={handleOrder}
                className="form"
                style={{ marginTop: 20 }}
              >
                <label>Delivery Date</label>

                <input
                  className="field"
                  type="date"
                  min={minDate}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  required
                />

                <label>Delivery Address</label>

                <textarea
                  className="field"
                  rows={3}
                  placeholder="Enter your full delivery address"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                />

                <label>Additional Message (Optional)</label>

                <textarea
                  className="field"
                  rows={2}
                  placeholder="Special instructions"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />

                {error && (
                  <p style={{ color: "red" }}>{error}</p>
                )}

                <button
                  className="btn"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Confirm Order"}
                </button>
              </form>
            )}

            {error && !success && user && user.role !== "customer" && (
              <p style={{ color: "red", marginTop: 12 }}>{error}</p>
            )}
          </div>

          <p className="muted" style={{ fontSize: 12 }}>
            Only approved and available menu items can be ordered.
          </p>
        </div>
      </div>
    </main>
  );
}
