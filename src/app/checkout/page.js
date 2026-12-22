
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  MapPin,
  MessageSquare,
  ShoppingBag,
  ShoppingCart,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Pizza,
  ShieldCheck,
} from "lucide-react";

import { authClient } from "../../lib/auth-client";
import { useCart } from "../../context/CartContext";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CheckoutPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const {
    items,
    ready,
    cartCount,
    cartTotal,
    clearCart,
  } = useCart();

  const user = session?.user;
  const role = user?.role;

  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [orderInfo, setOrderInfo] = useState(null);

  const minDate = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }, []);

  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString("en-BD")}`;

  // Redirect unauthenticated users.
  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login?redirect=/checkout");
      return;
    }

    if (role !== "customer") {
      router.replace("/");
    }
  }, [user, role, isPending, router]);

  // Redirect if cart is empty.
  useEffect(() => {
    if (!ready || isPending || !user || role !== "customer") return;

    if (items.length === 0 && !success) {
      router.replace("/cart");
    }
  }, [ready, items.length, isPending, user, role, success, router]);

  const handleCheckout = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (!user || role !== "customer") {
      setError("Please login with a customer account to place an order.");
      return;
    }

    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    if (!deliveryDate || deliveryDate < minDate) {
      setError("Please select a valid future delivery date.");
      return;
    }

    if (deliveryAddress.trim().length < 5) {
      setError("Please enter a complete delivery address.");
      return;
    }

    if (deliveryAddress.trim().length > 500) {
      setError("Delivery address must be within 500 characters.");
      return;
    }

    const checkoutItems = items.map((item) => ({
      itemId: item._id,
      quantity: item.quantity,
    }));

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/api/orders/checkout`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: checkoutItems,
          deliveryDate,
          deliveryAddress: deliveryAddress.trim(),
          message: message.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to place your order."
        );
      }

      // Clear cart only after successful order creation.
      clearCart();

      setOrderInfo({
        batchId: result.batchId,
        count: result.count,
        grandTotal: result.grandTotal,
      });

      setSuccess(true);
    } catch (err) {
      console.error("Checkout error:", err);

      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || !ready) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#fffaf2] px-4">
        <div className="text-center">
          <Loader2
            size={38}
            className="mx-auto animate-spin text-[#c93627]"
          />
          <p className="mt-4 text-sm font-medium text-[#81766d]">
            Preparing your checkout...
          </p>
        </div>
      </main>
    );
  }

  if (!user || role !== "customer") {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#fffaf2] px-4">
        <div className="text-center">
          <Loader2
            size={34}
            className="mx-auto animate-spin text-[#c93627]"
          />
          <p className="mt-4 text-[#81766d]">
            Redirecting...
          </p>
        </div>
      </main>
    );
  }

  // Successful checkout screen.
  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fffaf2] px-4 py-12">
        <div className="w-full max-w-xl rounded-3xl border border-[#eee2d5] bg-white p-7 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
            <CheckCircle2 size={44} />
          </div>

          <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-green-600">
            Order Successful
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-[#29211e]">
            Thank You!
          </h1>

          <p className="mt-3 leading-7 text-[#81766d]">
            Your pizza order has been placed successfully.
            The vendor will review and process your order.
          </p>

          <div className="mt-7 rounded-2xl bg-[#fffaf2] p-5 text-left">
            <div className="flex justify-between gap-3 border-b border-[#eee2d5] pb-3">
              <span className="text-sm text-[#81766d]">
                Order Items
              </span>
              <span className="font-bold text-[#29211e]">
                {orderInfo?.count || 0}
              </span>
            </div>

            <div className="flex justify-between gap-3 pt-3">
              <span className="text-sm text-[#81766d]">
                Order Total
              </span>
              <span className="font-extrabold text-[#c93627]">
                {formatPrice(orderInfo?.grandTotal)}
              </span>
            </div>

            {orderInfo?.batchId && (
              <p className="mt-4 break-all text-xs text-[#81766d]">
                Order Reference: {orderInfo.batchId}
              </p>
            )}
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <Link
              href="/dashboard/orders"
              className="flex items-center justify-center gap-2 rounded-full bg-[#c93627] px-5 py-3.5 font-bold text-white transition hover:bg-[#a92b20]"
            >
              <ShoppingBag size={18} />
              View My Orders
            </Link>

            <Link
              href="/menu"
              className="flex items-center justify-center gap-2 rounded-full border border-[#eee2d5] px-5 py-3.5 font-bold text-[#29211e] transition hover:border-[#c93627] hover:text-[#c93627]"
            >
              Explore Menu
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#fffaf2] px-4 py-10 md:py-14">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/cart"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#81766d] transition hover:text-[#c93627]"
          >
            <ArrowLeft size={17} />
            Back to Cart
          </Link>

          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#c93627]">
            Complete Your Purchase
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-[#29211e] md:text-4xl">
            Checkout
          </h1>

          <p className="mt-2 text-sm text-[#81766d]">
            Provide your delivery information to place your order.
          </p>
        </div>

        <form
          onSubmit={handleCheckout}
          className="grid items-start gap-8 lg:grid-cols-[1fr_370px]"
        >
          {/* Delivery Form */}
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#eee2d5] bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff1e7] text-[#c93627]">
                  <MapPin size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-[#29211e]">
                    Delivery Information
                  </h2>
                  <p className="text-xs text-[#81766d]">
                    Where should we deliver your pizza?
                  </p>
                </div>
              </div>

              {/* Delivery Date */}
              <div className="mb-5">
                <label
                  htmlFor="deliveryDate"
                  className="mb-2 block text-sm font-bold text-[#29211e]"
                >
                  Delivery Date *
                </label>

                <div className="relative">
                  <CalendarDays
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#81766d]"
                  />

                  <input
                    id="deliveryDate"
                    type="date"
                    min={minDate}
                    required
                    value={deliveryDate}
                    onChange={(event) =>
                      setDeliveryDate(event.target.value)
                    }
                    className="w-full rounded-xl border border-[#eadbcf] bg-[#fffaf2] py-3.5 pl-12 pr-4 text-sm text-[#29211e] outline-none transition focus:border-[#c93627] focus:ring-2 focus:ring-[#c93627]/10"
                  />
                </div>
              </div>

              {/* Delivery Address */}
              <div className="mb-5">
                <label
                  htmlFor="deliveryAddress"
                  className="mb-2 block text-sm font-bold text-[#29211e]"
                >
                  Delivery Address *
                </label>

                <textarea
                  id="deliveryAddress"
                  required
                  minLength={5}
                  maxLength={500}
                  rows={4}
                  value={deliveryAddress}
                  onChange={(event) =>
                    setDeliveryAddress(event.target.value)
                  }
                  placeholder="House number, road, area, city..."
                  className="w-full resize-y rounded-xl border border-[#eadbcf] bg-[#fffaf2] px-4 py-3.5 text-sm text-[#29211e] outline-none transition placeholder:text-[#a39a91] focus:border-[#c93627] focus:ring-2 focus:ring-[#c93627]/10"
                />

                <p className="mt-1 text-right text-xs text-[#a39a91]">
                  {deliveryAddress.length}/500
                </p>
              </div>

              {/* Additional Message */}
              <div>
                <label
                  htmlFor="message"
                  className="mb-2 flex items-center gap-2 text-sm font-bold text-[#29211e]"
                >
                  <MessageSquare size={17} />
                  Additional Message (Optional)
                </label>

                <textarea
                  id="message"
                  rows={3}
                  maxLength={1000}
                  value={message}
                  onChange={(event) =>
                    setMessage(event.target.value)
                  }
                  placeholder="Any special instructions for your order?"
                  className="w-full resize-y rounded-xl border border-[#eadbcf] bg-[#fffaf2] px-4 py-3.5 text-sm text-[#29211e] outline-none transition placeholder:text-[#a39a91] focus:border-[#c93627] focus:ring-2 focus:ring-[#c93627]/10"
                />
              </div>
            </div>

            {/* Customer Information */}
            <div className="rounded-2xl border border-[#eee2d5] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="mb-4 text-lg font-extrabold text-[#29211e]">
                Customer Information
              </h2>

              <div className="space-y-3">
                <div>
                  <p className="text-xs text-[#81766d]">Full Name</p>
                  <p className="mt-1 font-bold text-[#29211e]">
                    {user.name || "Customer"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#81766d]">Email Address</p>
                  <p className="mt-1 break-all font-semibold text-[#29211e]">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </section>

          {/* Order Summary */}
          <aside className="h-fit rounded-2xl border border-[#eee2d5] bg-white p-5 shadow-sm lg:sticky lg:top-24 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff1e7] text-[#c93627]">
                <ShoppingCart size={20} />
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-[#29211e]">
                  Order Summary
                </h2>

                <p className="text-xs text-[#81766d]">
                  {cartCount} total items
                </p>
              </div>
            </div>

            <div className="my-5 space-y-4">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center gap-3"
                >
                  <img
                    src={item.image}
                    alt={item.itemName}
                    className="h-14 w-14 rounded-xl bg-[#fff1e7] object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#29211e]">
                      {item.itemName}
                    </p>

                    <p className="mt-1 text-xs text-[#81766d]">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-extrabold text-[#29211e]">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-[#eadbcf] pt-5">
              <div className="flex justify-between text-sm text-[#81766d]">
                <span>Subtotal</span>
                <span className="font-bold text-[#29211e]">
                  {formatPrice(cartTotal)}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="font-bold text-[#29211e]">
                  Total
                </span>

                <span className="text-2xl font-extrabold text-[#c93627]">
                  {formatPrice(cartTotal)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#fffaf2] p-3">
              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-green-600"
              />

              <p className="text-xs leading-5 text-[#81766d]">
                Your order will be sent to the vendor for confirmation.
                Payment arrangements are handled according to the
                platform's available order process.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#c93627] px-5 py-4 font-bold text-white shadow-sm transition hover:bg-[#a92b20] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>
                  Confirm Purchase
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            <Link
              href="/cart"
              className="mt-4 block text-center text-sm font-semibold text-[#81766d] transition hover:text-[#c93627]"
            >
              Return to Cart
            </Link>
          </aside>
        </form>
      </div>
    </main>
  );
}
