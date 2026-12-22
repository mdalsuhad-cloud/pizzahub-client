
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Eye,
  Loader2,
  Pizza,
  Receipt,
  Ban,
  AlertCircle,
} from "lucide-react";

import { authClient } from "../../../lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  accepted: "bg-blue-50 text-blue-700 border-blue-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  cancelled: "bg-gray-100 text-gray-600 border-gray-200",
  delivered: "bg-green-50 text-green-700 border-green-200",
};

function StatusBadge({ status }) {
  const value = (status || "pending").toLowerCase();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold capitalize ${
        statusStyles[value] || "bg-stone-100 text-stone-600 border-stone-200"
      }`}
    >
      {value === "accepted" || value === "delivered" ? (
        <CheckCircle2 size={14} />
      ) : value === "cancelled" || value === "rejected" ? (
        <XCircle size={14} />
      ) : (
        <Clock3 size={14} />
      )}
      {value}
    </span>
  );
}

function formatDate(date) {
  if (!date) return "Not specified";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not specified";

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(price) {
  return `৳${Number(price || 0).toLocaleString("en-BD")}`;
}

export default function MyOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch(`${API_URL}/api/orders/mine`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to load orders.");
      }

      const orderList = Array.isArray(result)
        ? result
        : result.data || result.orders || [];

      setOrders(orderList);
    } catch (err) {
      console.error("Fetch orders error:", err);
      setError(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Authentication and role check.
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

  // Fetch orders after customer authentication.
  useEffect(() => {
    if (isPending || !user || user.role !== "customer") return;

    fetchOrders();
  }, [isPending, user, fetchOrders]);

  const handleCancel = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    setCancellingId(orderId);
    setError("");

    try {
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

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to cancel order.");
      }

      await fetchOrders(true);
    } catch (err) {
      console.error("Cancel order error:", err);
      setError(err.message || "Order cancellation failed.");
    } finally {
      setCancellingId("");
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFAF2]">
        <Loader2 className="animate-spin text-[#C93627]" size={32} />
      </div>
    );
  }

  if (!user || user.role !== "customer") {
    return null;
  }

  const pendingCount = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const acceptedCount = orders.filter(
    (order) => order.status === "accepted"
  ).length;

  const cancelledCount = orders.filter((order) =>
    ["cancelled", "rejected"].includes(order.status)
  ).length;

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  const filters = [
    { value: "all", label: "All Orders" },
    { value: "pending", label: "Pending" },
    { value: "accepted", label: "Accepted" },
    { value: "rejected", label: "Rejected" },
    { value: "cancelled", label: "Cancelled" },
  ];

  return (
    <main className="min-h-screen bg-[#FFFAF2] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-[#C93627]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#C93627]">
              <ShoppingBag size={17} />
              CUSTOMER ORDERS
            </div>

            <h1 className="text-3xl font-extrabold text-[#292D35] sm:text-4xl">
              My Orders
            </h1>

            <p className="mt-2 text-sm text-stone-500">
              Track and manage your PizzaHub orders.
            </p>
          </div>

          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8DED3] bg-white px-5 py-3 text-sm font-bold text-[#292D35] transition hover:border-[#C93627] hover:text-[#C93627] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Orders
          </button>
        </div>

        {/* STATISTICS */}
        <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              label: "Total Orders",
              value: orders.length,
              icon: ShoppingBag,
            },
            {
              label: "Pending",
              value: pendingCount,
              icon: Clock3,
            },
            {
              label: "Accepted",
              value: acceptedCount,
              icon: CheckCircle2,
            },
            {
              label: "Cancelled / Rejected",
              value: cancelledCount,
              icon: XCircle,
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#EEE2D5] bg-white p-4 shadow-sm"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#FCE8DF] text-[#C93627]">
                  <Icon size={18} />
                </div>

                <p className="text-2xl font-extrabold text-[#292D35]">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs font-medium text-stone-500">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* FILTERS */}
        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-full px-4 py-2.5 text-xs font-bold transition ${
                filter === item.value
                  ? "bg-[#C93627] text-white"
                  : "border border-[#E8DED3] bg-white text-stone-600 hover:border-[#C93627] hover:text-[#C93627]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* ORDER LIST */}
        {filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-[#EEE2D5] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#FCE8DF] text-[#C93627]">
              <Package size={36} />
            </div>

            <h2 className="text-xl font-extrabold text-[#292D35]">
              {orders.length === 0 ? "No Orders Yet" : "No Orders Found"}
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-500">
              {orders.length === 0
                ? "You haven't placed any orders yet. Explore our delicious pizzas and place your first order!"
                : "There are no orders in this status category."}
            </p>

            <Link
              href="/menu"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#C93627] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A92D21]"
            >
              <Pizza size={17} />
              Explore Menu
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => {
              const orderId = order._id || order.id;
              const itemName = order.itemName || "Pizza Order";

              const quantity = Number(order.quantity || 1);
              const unitPrice = Number(order.price || 0);

              const totalPrice = Number(
                order.totalPrice ?? unitPrice * quantity
              );

              const canCancel = order.status === "pending";

              return (
                <div
                  key={String(orderId)}
                  className="overflow-hidden rounded-2xl border border-[#EEE2D5] bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* ORDER HEADER */}
                  <div className="flex flex-col gap-4 border-b border-[#F0E8DF] p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#FCE8DF] text-[#C93627]">
                        {order.itemImage ? (
                          <img
                            src={order.itemImage}
                            alt={itemName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Pizza size={23} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h2 className="truncate font-bold text-[#292D35]">
                          {itemName}
                        </h2>

                        <p className="mt-1 text-xs text-stone-400">
                          Order ID: {String(orderId || "").slice(-8)}
                        </p>

                        {order.batchId && (
                          <p className="mt-1 break-all text-xs text-stone-400">
                            Purchase Ref: {order.batchId}
                          </p>
                        )}
                      </div>
                    </div>

                    <StatusBadge status={order.status} />
                  </div>

                  {/* ORDER INFORMATION */}
                  <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="mb-1 flex items-center gap-2 text-xs text-stone-400">
                        <CalendarDays size={15} />
                        Order Date
                      </p>

                      <p className="text-sm font-semibold text-[#292D35]">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 flex items-center gap-2 text-xs text-stone-400">
                        <Truck size={15} />
                        Delivery Date
                      </p>

                      <p className="text-sm font-semibold text-[#292D35]">
                        {formatDate(order.deliveryDate)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 flex items-center gap-2 text-xs text-stone-400">
                        <MapPin size={15} />
                        Delivery Address
                      </p>

                      <p className="line-clamp-2 text-sm font-semibold text-[#292D35]">
                        {order.deliveryAddress || "Not specified"}
                      </p>
                    </div>
                  </div>

                  {/* PRICE SUMMARY */}
                  <div className="border-t border-[#F0E8DF] bg-[#FFFCF8] p-5">
                    <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-stone-400">
                          Quantity
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#292D35]">
                          {quantity} item(s)
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-stone-400">
                          Unit Price
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#292D35]">
                          {formatPrice(unitPrice)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-stone-400">
                          Total Amount
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-[#C93627]">
                          {formatPrice(totalPrice)}
                        </p>
                      </div>
                    </div>

                    {order.message && (
                      <div className="mb-4 rounded-xl bg-white p-3">
                        <p className="text-xs font-bold text-stone-500">
                          Additional Message
                        </p>
                        <p className="mt-1 text-sm text-[#292D35]">
                          {order.message}
                        </p>
                      </div>
                    )}

                    {/* ACTIONS */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0E8DF] pt-4">
                      <p className="text-xs text-stone-400">
                        Placed: {formatDate(order.createdAt)}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {canCancel && (
                          <button
                            onClick={() => handleCancel(orderId)}
                            disabled={cancellingId === orderId}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            {cancellingId === orderId ? (
                              <Loader2
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <Ban size={16} />
                            )}
                            Cancel Order
                          </button>
                        )}

                        <Link
                          href={`/dashboard/orders/${orderId}`}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292D35] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#444B55]"
                        >
                          <Eye size={16} />
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-8 flex justify-center">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#C93627] transition hover:gap-3"
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
