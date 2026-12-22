
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  XCircle,
  Truck,
  Package,
  CalendarDays,
  MapPin,
  RefreshCw,
  Loader2,
  Pizza,
  AlertCircle,
  Receipt,
  Ban,
  MessageSquare,
} from "lucide-react";

import { authClient } from "../../../../lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const statusConfig = {
  pending: {
    label: "Pending",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock3,
  },
  accepted: {
    label: "Accepted",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    color: "bg-red-50 text-red-700 border-red-200",
    icon: XCircle,
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-gray-100 text-gray-600 border-gray-200",
    icon: Ban,
  },
  delivered: {
    label: "Delivered",
    color: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle2,
  },
};

function formatPrice(value) {
  return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const config =
    statusConfig[status] || statusConfig.pending;

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold ${config.color}`}
    >
      <Icon size={16} />
      {config.label}
    </span>
  );
}

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const orderId = params?.id;

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  const fetchOrder = useCallback(async (refresh = false) => {
    if (!orderId) return;

    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(
        `${API_URL}/api/orders/${orderId}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load order details."
        );
      }

      setOrder(result.data || result.order || null);

      if (!result.data && !result.order) {
        throw new Error("Order information was not found.");
      }
    } catch (err) {
      console.error("Order details error:", err);
      setError(err.message || "Failed to load order.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "customer") {
      router.replace("/");
    }
  }, [user, isPending, router]);

  useEffect(() => {
    if (
      !isPending &&
      user?.role === "customer" &&
      orderId
    ) {
      fetchOrder();
    }
  }, [isPending, user, orderId, fetchOrder]);

  const handleCancel = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/orders/${orderId}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to cancel order."
        );
      }

      await fetchOrder(true);
    } catch (err) {
      setError(err.message || "Order cancellation failed.");
    } finally {
      setCancelling(false);
    }
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#fffaf2]">
        <div className="text-center">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-[#c93627]"
          />
          <p className="mt-3 text-sm text-[#81766d]">
            Loading order details...
          </p>
        </div>
      </main>
    );
  }

  if (!user || user.role !== "customer") return null;

  return (
    <main className="min-h-screen bg-[#fffaf2] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/dashboard/orders"
          className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-[#81766d] transition hover:text-[#c93627]"
        >
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#c93627]">
              Customer Order
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-[#29211e]">
              Order Details
            </h1>

            <p className="mt-2 break-all text-sm text-[#81766d]">
              Order ID: {orderId}
            </p>
          </div>

          <button
            onClick={() => fetchOrder(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-[#eee2d5] bg-white px-4 py-3 text-sm font-bold text-[#29211e] transition hover:border-[#c93627] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {!order ? (
          <div className="rounded-2xl border border-[#eee2d5] bg-white p-10 text-center">
            <Package
              size={40}
              className="mx-auto text-[#c93627]"
            />
            <h2 className="mt-4 text-xl font-bold text-[#29211e]">
              Order Not Found
            </h2>
            <p className="mt-2 text-sm text-[#81766d]">
              We could not find this order or you may not have access to it.
            </p>
            <Link
              href="/dashboard/orders"
              className="mt-6 inline-flex rounded-xl bg-[#c93627] px-6 py-3 text-sm font-bold text-white"
            >
              Back to Orders
            </Link>
          </div>
        ) : (
          <>
            {/* STATUS */}
            <section className="mb-6 rounded-2xl border border-[#eee2d5] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-[#81766d]">
                    Current Order Status
                  </p>
                  <div className="mt-3">
                    <StatusBadge status={order.status} />
                  </div>
                </div>

                {order.status === "pending" && (
                  <button
                    onClick={handleCancel}
                    disabled={cancelling}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    {cancelling ? (
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <XCircle size={17} />
                    )}
                    Cancel Order
                  </button>
                )}
              </div>
            </section>

            {/* PIZZA INFORMATION */}
            <section className="mb-6 overflow-hidden rounded-2xl border border-[#eee2d5] bg-white shadow-sm">
              <div className="border-b border-[#eee2d5] px-6 py-4">
                <h2 className="flex items-center gap-2 font-extrabold text-[#29211e]">
                  <Pizza size={19} className="text-[#c93627]" />
                  Pizza Information
                </h2>
              </div>

              <div className="p-6">
                <div className="flex flex-col gap-5 sm:flex-row">
                  {order.itemImage ? (
                    <img
                      src={order.itemImage}
                      alt={order.itemName || "Pizza"}
                      className="h-48 w-full rounded-xl bg-[#fff1e7] object-cover sm:w-52"
                    />
                  ) : (
                    <div className="flex h-48 w-full items-center justify-center rounded-xl bg-[#fff1e7] text-[#c93627] sm:w-52">
                      <Pizza size={50} />
                    </div>
                  )}

                  <div className="flex-1">
                    <h3 className="text-2xl font-extrabold text-[#29211e]">
                      {order.itemName || "Pizza Order"}
                    </h3>

                    <p className="mt-2 text-sm text-[#81766d]">
                      {order.category || "Pizza"}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-4">
                      <div className="rounded-xl bg-[#fffaf2] p-4">
                        <p className="text-xs text-[#81766d]">
                          Quantity
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-[#29211e]">
                          {order.quantity || 1}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#fffaf2] p-4">
                        <p className="text-xs text-[#81766d]">
                          Unit Price
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-[#29211e]">
                          {formatPrice(order.price)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* PRICE SUMMARY */}
            <section className="mb-6 rounded-2xl border border-[#eee2d5] bg-white p-6 shadow-sm">
              <h2 className="mb-5 flex items-center gap-2 font-extrabold text-[#29211e]">
                <Receipt size={19} className="text-[#c93627]" />
                Payment Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-4 text-[#81766d]">
                  <span>
                    Pizza Price × {order.quantity || 1}
                  </span>
                  <span className="font-semibold text-[#29211e]">
                    {formatPrice(
                      Number(order.price || 0) *
                      Number(order.quantity || 1)
                    )}
                  </span>
                </div>

                <div className="border-t border-dashed border-[#eee2d5] pt-4">
                  <div className="flex justify-between gap-4">
                    <span className="font-bold text-[#29211e]">
                      Total Amount
                    </span>
                    <span className="text-2xl font-extrabold text-[#c93627]">
                      {formatPrice(
                        order.totalPrice ??
                        Number(order.price || 0) *
                        Number(order.quantity || 1)
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* DELIVERY INFORMATION */}
            <section className="mb-6 rounded-2xl border border-[#eee2d5] bg-white p-6 shadow-sm">
              <h2 className="mb-5 flex items-center gap-2 font-extrabold text-[#29211e]">
                <Truck size={19} className="text-[#c93627]" />
                Delivery Information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#81766d]">
                    <CalendarDays size={16} />
                    Delivery Date
                  </p>
                  <p className="text-sm font-bold text-[#29211e]">
                    {formatDate(order.deliveryDate)}
                  </p>
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#81766d]">
                    <CalendarDays size={16} />
                    Order Date
                  </p>
                  <p className="text-sm font-bold text-[#29211e]">
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#81766d]">
                    <MapPin size={16} />
                    Delivery Address
                  </p>
                  <p className="break-words text-sm font-bold text-[#29211e]">
                    {order.deliveryAddress || "Not specified"}
                  </p>
                </div>
              </div>
            </section>

            {/* ADDITIONAL MESSAGE */}
            {order.message && (
              <section className="mb-6 rounded-2xl border border-[#eee2d5] bg-white p-6 shadow-sm">
                <h2 className="mb-3 flex items-center gap-2 font-extrabold text-[#29211e]">
                  <MessageSquare
                    size={19}
                    className="text-[#c93627]"
                  />
                  Additional Message
                </h2>

                <p className="whitespace-pre-wrap text-sm leading-7 text-[#81766d]">
                  {order.message}
                </p>
              </section>
            )}

            {/* PURCHASE REFERENCE */}
            {order.batchId && (
              <section className="mb-6 rounded-2xl border border-[#eee2d5] bg-white p-6 shadow-sm">
                <p className="text-xs font-semibold text-[#81766d]">
                  Purchase Reference
                </p>
                <p className="mt-2 break-all text-sm font-bold text-[#29211e]">
                  {order.batchId}
                </p>
              </section>
            )}

            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard/orders"
                className="inline-flex items-center gap-2 rounded-xl border border-[#eee2d5] bg-white px-5 py-3 text-sm font-bold text-[#29211e] transition hover:border-[#c93627] hover:text-[#c93627]"
              >
                <ArrowLeft size={17} />
                Back to Orders
              </Link>

              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-xl bg-[#c93627] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#a92b20]"
              >
                <ShoppingBag size={17} />
                Continue Shopping
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
