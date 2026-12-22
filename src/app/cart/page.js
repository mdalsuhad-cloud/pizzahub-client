
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "../../context/CartContext";

export default function CartPage() {
  const {
    items,
    ready,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotal,
  } = useCart();

  const [confirmClear, setConfirmClear] = useState(false);

  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString("en-BD")}`;

  if (!ready) {
    return (
      <main className="min-h-[70vh] bg-[#fffaf2] px-4 py-20">
        <div className="mx-auto max-w-6xl text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#f3d8c7] border-t-[#c93627]" />
          <p className="mt-4 text-[#81766d]">Loading your cart...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffaf2] px-4 py-10 md:py-14">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-[#c93627]">
              Your Shopping Cart
            </p>

            <h1 className="text-3xl font-extrabold text-[#29211e] md:text-4xl">
              My Cart
            </h1>

            <p className="mt-2 text-sm text-[#81766d]">
              {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-full border border-[#eadbcf] px-5 py-3 text-sm font-bold text-[#29211e] transition hover:border-[#c93627] hover:text-[#c93627]"
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-[#eee2d5] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#fff1e7] text-[#c93627]">
              <ShoppingCart size={35} />
            </div>

            <h2 className="mt-6 text-2xl font-extrabold text-[#29211e]">
              Your cart is empty!
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#81766d]">
              You haven't added any delicious pizzas yet.
              Explore our menu and find your favourite pizza.
            </p>

            <Link
              href="/menu"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#c93627] px-7 py-3.5 font-bold text-white transition hover:bg-[#a92b20]"
            >
              <ShoppingBag size={18} />
              Explore Menu
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_350px]">
            {/* Cart Items */}
            <section className="space-y-4">
              {items.map((item) => (
                <article
                  key={item._id}
                  className="rounded-2xl border border-[#eee2d5] bg-white p-4 shadow-sm sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <img
                      src={item.image}
                      alt={item.itemName}
                      className="h-36 w-full rounded-xl bg-[#fff1e7] object-cover sm:h-32 sm:w-36"
                    />

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-extrabold text-[#29211e]">
                            {item.itemName}
                          </h3>

                          <p className="mt-1 text-sm text-[#81766d]">
                            {item.category || "Pizza"}
                          </p>

                          <p className="mt-2 text-sm font-semibold text-[#c93627]">
                            {formatPrice(item.price)} / item
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item._id)}
                          aria-label={`Remove ${item.itemName}`}
                          className="rounded-lg p-2 text-[#a39a91] transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={19} />
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3 rounded-full border border-[#eee2d5] p-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item._id, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#29211e] transition hover:bg-[#fff1e7]"
                          >
                            <Minus size={15} />
                          </button>

                          <span className="min-w-6 text-center text-sm font-bold text-[#29211e]">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            disabled={item.quantity >= 20}
                            onClick={() =>
                              updateQuantity(item._id, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#29211e] transition hover:bg-[#fff1e7] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus size={15} />
                          </button>
                        </div>

                        <p className="text-lg font-extrabold text-[#29211e]">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}

              <div className="flex justify-end">
                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="text-sm font-semibold text-red-600 hover:underline"
                  >
                    Clear Cart
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm text-[#81766d]">
                      Remove all items?
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        clearCart();
                        setConfirmClear(false);
                      }}
                      className="text-sm font-bold text-red-600"
                    >
                      Yes, clear
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="text-sm font-semibold text-[#81766d]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Order Summary */}
            <aside className="h-fit rounded-2xl border border-[#eee2d5] bg-white p-6 shadow-sm lg:sticky lg:top-24">
              <h2 className="text-xl font-extrabold text-[#29211e]">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between text-sm text-[#81766d]">
                  <span>Total Items</span>
                  <span className="font-bold text-[#29211e]">
                    {cartCount}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-[#81766d]">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#29211e]">
                    {formatPrice(cartTotal)}
                  </span>
                </div>

                <div className="border-t border-dashed border-[#eadbcf]" />

                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#29211e]">
                    Total
                  </span>

                  <span className="text-2xl font-extrabold text-[#c93627]">
                    {formatPrice(cartTotal)}
                  </span>
                </div>

                <p className="text-xs leading-5 text-[#81766d]">
                  Delivery charges, if any, will be confirmed by the vendor.
                </p>
              </div>

              <Link
                href="/checkout"
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#c93627] px-5 py-4 font-bold text-white transition hover:bg-[#a92b20]"
              >
                Proceed to Checkout
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/menu"
                className="mt-4 block text-center text-sm font-semibold text-[#81766d] hover:text-[#c93627]"
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
