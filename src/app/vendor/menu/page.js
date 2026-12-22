
  "use client";

  import { useCallback, useEffect, useMemo, useState } from "react";
  import Link from "next/link";
  import { useRouter } from "next/navigation";
  import {
    ArrowLeft,
    Plus,
    Search,
    Pencil,
    Trash2,
    Power,
    Loader2,
    RefreshCw,
    Pizza,
    AlertCircle,
    Eye,
    X,
    MapPin,
    Tag,
    CalendarDays,
    CheckCircle2,
    Clock3,
    XCircle,
    Filter,
    UtensilsCrossed,
  } from "lucide-react";
  import { authClient } from "../../../lib/auth-client";

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const PLACEHOLDER = "/images/pizza-placeholder.png";

  const statusStyles = {
    approved: "bg-green-50 text-green-700 border-green-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  };

  function StatusBadge({ status }) {
    const value = status || "pending";

    const Icon =
      value === "approved"
        ? CheckCircle2
        : value === "rejected"
          ? XCircle
          : Clock3;

    return (
      <span
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold capitalize ${
          statusStyles[value] || statusStyles.pending
        }`}
      >
        <Icon size={13} />
        {value}
      </span>
    );
  }

  function DetailModal({ item, onClose }) {
    if (!item) return null;

    const image = item.images?.[0] || item.image || PLACEHOLDER;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-white px-5 py-4">
            <h2 className="font-serif text-xl font-bold text-[#292D35]">
              Menu Item Details
            </h2>

            <button
              onClick={onClose}
              className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
              aria-label="Close details"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-5 sm:p-6">
            <img
              src={image}
              alt={item.itemName}
              className="h-56 w-full rounded-xl bg-stone-100 object-cover"
              onError={(event) => {
                event.currentTarget.src = PLACEHOLDER;
              }}
            />

            <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#292D35]">
                  {item.itemName}
                </h3>
                <p className="mt-1 text-sm text-stone-500">
                  {item.category}
                </p>
              </div>

              <p className="text-2xl font-bold text-[#A44834]">
                ৳{Number(item.price || 0).toFixed(2)}
              </p>
            </div>

            <div className="mt-5 rounded-xl bg-[#FBF9F5] p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-400">
                Description
              </p>
              <p className="text-sm leading-7 text-stone-700">
                {item.description || "No description provided."}
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-stone-100 p-4">
                <Tag className="text-[#A44834]" size={20} />
                <div>
                  <p className="text-xs text-stone-400">Category</p>
                  <p className="text-sm font-semibold text-stone-700">
                    {item.category}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-stone-100 p-4">
                <MapPin className="text-[#A44834]" size={20} />
                <div>
                  <p className="text-xs text-stone-400">Location</p>
                  <p className="text-sm font-semibold text-stone-700">
                    {item.location || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-stone-100 p-4">
                <CalendarDays className="text-[#A44834]" size={20} />
                <div>
                  <p className="text-xs text-stone-400">Created</p>
                  <p className="text-sm font-semibold text-stone-700">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString()
                      : "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-stone-100 p-4">
                <Power className="text-[#A44834]" size={20} />
                <div>
                  <p className="text-xs text-stone-400">Availability</p>
                  <p className="text-sm font-semibold capitalize text-stone-700">
                    {item.isActive ? "Active" : "Inactive"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-100 p-4">
              <div>
                <p className="mb-1 text-xs text-stone-400">
                  Admin Approval Status
                </p>
                <StatusBadge status={item.status} />
              </div>

              {item.status === "rejected" && (
                <p className="text-xs text-red-600">
                  Please review and update this item before resubmitting.
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end border-t border-stone-100 px-5 py-4">
            <button
              onClick={onClose}
              className="rounded-lg bg-[#A94330] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#913825]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  export default function VendorMenuPage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [busyId, setBusyId] = useState("");
    const [selectedItem, setSelectedItem] = useState(null);

    const loadItems = useCallback(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/api/menu/vendor/mine`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Could not load your menu items."
          );
        }

        setItems(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }, []);

    useEffect(() => {
      if (isPending) return;

      if (!session?.user) {
        router.replace("/login");
        return;
      }

      if (session.user.role !== "vendor") {
        router.replace(
          session.user.role === "admin" ? "/admin" : "/dashboard"
        );
        return;
      }

      loadItems();
    }, [session, isPending, router, loadItems]);

    const stats = useMemo(() => ({
      total: items.length,
      approved: items.filter((item) => item.status === "approved").length,
      pending: items.filter((item) => item.status === "pending").length,
      rejected: items.filter((item) => item.status === "rejected").length,
      active: items.filter(
        (item) => item.isActive && item.status === "approved"
      ).length,
    }), [items]);

    const filteredItems = useMemo(() => {
      return items.filter((item) => {
        const matchesSearch =
          (item.itemName || "")
            .toLowerCase()
            .includes(search.toLowerCase()) ||
          (item.category || "")
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus =
          statusFilter === "all" || item.status === statusFilter;

        return matchesSearch && matchesStatus;
      });
    }, [items, search, statusFilter]);

    const toggleActive = async (item) => {
      const id = String(item._id || item.id || "");

      if (!id || item.status !== "approved") return;

      setBusyId(id);

      try {
        const response = await fetch(
          `${API_URL}/api/menu/${id}/active`,
          {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isActive: !item.isActive }),
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not update availability.");
        }

        setItems((current) =>
          current.map((entry) =>
            String(entry._id || entry.id) === id
              ? { ...entry, isActive: !item.isActive }
              : entry
          )
        );
      } catch (err) {
        window.alert(err.message);
      } finally {
        setBusyId("");
      }
    };

    const deleteItem = async (item) => {
      const id = String(item._id || item.id || "");

      if (!id) return;

      if (!window.confirm(
        `Are you sure you want to permanently delete "${item.itemName}"?`
      )) {
        return;
      }

      setBusyId(id);

      try {
        const response = await fetch(`${API_URL}/api/menu/${id}`, {
          method: "DELETE",
          credentials: "include",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not delete item.");
        }

        setItems((current) =>
          current.filter(
            (entry) => String(entry._id || entry.id) !== id
          )
        );

        if (selectedItem && String(selectedItem._id) === id) {
          setSelectedItem(null);
        }
      } catch (err) {
        window.alert(err.message);
      } finally {
        setBusyId("");
      }
    };

    const statCards = [
      {
        label: "Total Items",
        value: stats.total,
        icon: Pizza,
        color: "bg-[#F8EEE5] text-[#A44834]",
      },
      {
        label: "Approved",
        value: stats.approved,
        icon: CheckCircle2,
        color: "bg-green-50 text-green-700",
      },
      {
        label: "Pending Review",
        value: stats.pending,
        icon: Clock3,
        color: "bg-amber-50 text-amber-700",
      },
      {
        label: "Rejected",
        value: stats.rejected,
        icon: XCircle,
        color: "bg-red-50 text-red-700",
      },
    ];

    if (isPending || !session?.user || session.user.role !== "vendor") {
      return (
        <main className="flex min-h-[65vh] items-center justify-center bg-[#FBF9F5]">
          <Loader2 className="animate-spin text-[#A94330]" size={32} />
        </main>
      );
    }

    return (
      <main className="min-h-screen bg-[#FBF9F5] px-4 py-8 text-[#292D35] sm:px-7 lg:px-10">
        <div className="mx-auto max-w-[1500px]">

          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <Link
                href="/vendor"
                className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-[#A44834]"
              >
                <ArrowLeft size={16} />
                Back to Dashboard
              </Link>

              <p className="text-xs font-bold uppercase tracking-[2px] text-[#A44834]">
                Vendor Workspace
              </p>

              <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
                My Menu Items
              </h1>

              <p className="mt-2 text-sm text-stone-500">
                Manage your pizzas, availability and approval status.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={loadItems}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DED6CC] bg-white px-4 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <Link
                href="/vendor/menu/add"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A94330] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#913825]"
              >
                <Plus size={18} />
                Add Menu Item
              </Link>
            </div>
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={20} />
              <span>{error}</span>
              <button
                onClick={loadItems}
                className="ml-auto font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map(({ label, value, icon: Icon, color }) => (
              <div
                key={label}
                className="rounded-2xl border border-[#EAE5DE] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-stone-500">
                    {label}
                  </p>
                  <span className={`rounded-xl p-3 ${color}`}>
                    <Icon size={21} />
                  </span>
                </div>

                <p className="mt-3 text-3xl font-bold">
                  {loading ? "—" : value}
                </p>
              </div>
            ))}
          </div>

          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#EAE5DE] bg-white p-4 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by pizza name or category..."
                className="w-full rounded-xl border border-stone-200 bg-[#FBF9F5] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#A94330] focus:ring-2 focus:ring-[#A94330]/10"
              />
            </div>

            <div className="relative sm:w-56">
              <Filter
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full appearance-none rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#A94330]"
              >
                <option value="all">All Approval Status</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-2 border-b border-stone-100 px-5 py-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-serif text-xl font-bold">
                  Your Products
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  {filteredItems.length} item(s) found
                </p>
              </div>

              <div className="text-xs text-stone-500">
                <span className="font-semibold text-green-700">
                  {stats.active} active
                </span>
                {" "}approved item(s)
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-stone-400">
                <Loader2 size={30} className="animate-spin text-[#A94330]" />
                <p className="text-sm">Loading your menu items...</p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F8EEE5] text-[#A94330]">
                  <Pizza size={30} />
                </div>

                <h3 className="font-serif text-xl font-bold">
                  {items.length === 0
                    ? "Your menu is empty"
                    : "No matching items found"}
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-stone-500">
                  {items.length === 0
                    ? "Add your first pizza and it will appear here after submission."
                    : "Try another search term or change the approval status filter."}
                </p>

                {items.length === 0 && (
                  <Link
                    href="/vendor/menu/add"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#A94330] px-5 py-3 text-sm font-bold text-white hover:bg-[#913825]"
                  >
                    <Plus size={17} />
                    Add Your First Item
                  </Link>
                )}
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-[#FBF9F5] text-xs uppercase tracking-wider text-stone-500">
                      <tr>
                        <th className="px-5 py-4">Menu Item</th>
                        <th className="px-5 py-4">Price</th>
                        <th className="px-5 py-4">Approval</th>
                        <th className="px-5 py-4">Availability</th>
                        <th className="px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredItems.map((item) => {
                        const id = String(item._id || item.id || "");
                        const busy = busyId === id;

                        return (
                          <tr
                            key={id}
                            className="border-t border-stone-100 transition hover:bg-[#FFFCF8]"
                          >
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={item.images?.[0] || item.image || PLACEHOLDER}
                                  alt={item.itemName}
                                  className="h-14 w-14 rounded-xl bg-stone-100 object-cover"
                                  onError={(event) => {
                                    event.currentTarget.src = PLACEHOLDER;
                                  }}
                                />
                                <div>
                                  <p className="font-bold text-[#292D35]">
                                    {item.itemName}
                                  </p>
                                  <p className="mt-1 text-xs text-stone-500">
                                    {item.category}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-5 py-4 font-bold">
                              ৳{Number(item.price || 0).toFixed(2)}
                            </td>

                            <td className="px-5 py-4">
                              <StatusBadge status={item.status} />
                            </td>

                            <td className="px-5 py-4">
                              {item.status === "approved" ? (
                                <button
                                  onClick={() => toggleActive(item)}
                                  disabled={busy}
                                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold disabled:opacity-50 ${
                                    item.isActive
                                      ? "bg-green-50 text-green-700 hover:bg-green-100"
                                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                                  }`}
                                >
                                  {busy ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    <Power size={14} />
                                  )}
                                  {item.isActive ? "Active" : "Inactive"}
                                </button>
                              ) : (
                                <span className="text-xs text-stone-400">
                                  Approval required
                                </span>
                              )}
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => setSelectedItem(item)}
                                  title="View details"
                                  className="rounded-lg border border-stone-200 p-2.5 text-stone-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  <Eye size={16} />
                                </button>

                                <Link
                                  href={`/vendor/menu/${id}/edit`}
                                  title="Edit item"
                                  className="rounded-lg border border-stone-200 p-2.5 text-stone-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                                >
                                  <Pencil size={16} />
                                </Link>

                                <button
                                  onClick={() => deleteItem(item)}
                                  disabled={busy}
                                  title="Delete item"
                                  className="rounded-lg border border-stone-200 p-2.5 text-stone-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                                >
                                  {busy ? (
                                    <Loader2 size={16} className="animate-spin" />
                                  ) : (
                                    <Trash2 size={16} />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-stone-100 md:hidden">
                  {filteredItems.map((item) => {
                    const id = String(item._id || item.id || "");
                    const busy = busyId === id;

                    return (
                      <div key={id} className="p-4">
                        <div className="flex gap-3">
                          <img
                            src={item.images?.[0] || item.image || PLACEHOLDER}
                            alt={item.itemName}
                            className="h-20 w-20 shrink-0 rounded-xl bg-stone-100 object-cover"
                            onError={(event) => {
                              event.currentTarget.src = PLACEHOLDER;
                            }}
                          />

                          <div className="min-w-0 flex-1">
                            <h3 className="truncate font-bold">
                              {item.itemName}
                            </h3>
                            <p className="mt-1 text-xs text-stone-500">
                              {item.category}
                            </p>
                            <p className="mt-2 font-bold text-[#A44834]">
                              ৳{Number(item.price || 0).toFixed(2)}
                            </p>
                            <div className="mt-2">
                              <StatusBadge status={item.status} />
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                          {item.status === "approved" ? (
                            <button
                              onClick={() => toggleActive(item)}
                              disabled={busy}
                              className="inline-flex items-center gap-2 rounded-lg bg-stone-100 px-3 py-2 text-xs font-bold text-stone-700 disabled:opacity-50"
                            >
                              {busy ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <Power size={14} />
                              )}
                              {item.isActive ? "Deactivate" : "Activate"}
                            </button>
                          ) : (
                            <span className="text-xs text-stone-400">
                              Approval required
                            </span>
                          )}

                          <div className="flex gap-2">
                            <button
                              onClick={() => setSelectedItem(item)}
                              className="rounded-lg border border-stone-200 p-2.5 text-stone-600"
                              aria-label="View details"
                            >
                              <Eye size={16} />
                            </button>

                            <Link
                              href={`/vendor/menu/${id}/edit`}
                              className="rounded-lg border border-stone-200 p-2.5 text-stone-600"
                              aria-label="Edit item"
                            >
                              <Pencil size={16} />
                            </Link>

                            <button
                              onClick={() => deleteItem(item)}
                              disabled={busy}
                              className="rounded-lg border border-stone-200 p-2.5 text-red-600 disabled:opacity-50"
                              aria-label="Delete item"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        <DetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      </main>
    );
  }
