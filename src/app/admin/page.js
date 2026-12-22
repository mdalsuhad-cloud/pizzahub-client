
"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState("");

  // Common API request
  const request = async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.message || "Request failed");
    }

    return result;
  };

  // Load dashboard
  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [overview, menu, userList] = await Promise.all([
        request("/api/admin/overview"),
        request("/api/admin/menu-items"),
        request("/api/admin/users"),
      ]);

      setStats(overview.data || {});
      setItems(menu.data || []);
      setUsers(userList.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Approve or Reject Pizza
  const updateMenuStatus = async (id, status) => {
    const action = status === "approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this pizza?`)) {
      return;
    }

    try {
      setWorking(id);
      setError("");
      setMessage("");

      const result = await request(
        `/api/admin/menu-items/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );

      setMessage(
        result.message || `Pizza ${status} successfully`
      );

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setWorking("");
    }
  };

  // Approve Customer as Vendor
  const promoteVendor = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to approve this customer as a vendor?"
      )
    ) {
      return;
    }

    try {
      setWorking(id);
      setError("");
      setMessage("");

      const result = await request(
        `/api/admin/users/${id}/vendor`,
        {
          method: "PATCH",
        }
      );

      setMessage(result.message || "Vendor approved successfully");

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setWorking("");
    }
  };

  if (loading && !stats) {
    return (
      <main className="container section">
        <p>Loading Admin Dashboard...</p>
      </main>
    );
  }

  if (error && !stats) {
    return (
      <main className="container section">
        <div className="panel">
          <h1 className="section-title">Admin Dashboard</h1>
          <p style={{ color: "red" }}>{error}</p>

          <a className="btn" href="/login">
            Go to Login
          </a>

          <button
            className="btn"
            onClick={loadDashboard}
            style={{ marginLeft: 10 }}
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="container section">

      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <div className="eyebrow">PizzaHub Administration</div>
          <h1 className="section-title">Admin Dashboard</h1>
          <p className="muted">
            Manage users, vendors and menu approvals.
          </p>
        </div>

        <button
          className="btn"
          onClick={loadDashboard}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh Data"}
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="notice" style={{ color: "red", marginTop: 20 }}>
          {error}
        </div>
      )}

      {message && (
        <div className="notice" style={{ color: "green", marginTop: 20 }}>
          {message}
        </div>
      )}

      {/* Overview */}
      <section style={{ marginTop: 32 }}>
        <h2 className="section-title">Overview</h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 16,
          }}
        >
          {[
            ["Total Users", stats?.totalUsers],
            ["Total Vendors", stats?.totalVendors],
            ["Customers", stats?.totalCustomers],
            ["Pending Menu Items", stats?.pendingItems],
          ].map(([label, value]) => (
            <div className="panel" key={label}>
              <p className="muted">{label}</p>
              <h2 style={{ fontSize: 32, margin: 0 }}>
                {value ?? 0}
              </h2>
            </div>
          ))}
        </div>
      </section>

      {/* Menu Approval */}
      <section style={{ marginTop: 40 }}>
        <h2 className="section-title">Pending Menu Approvals</h2>

        {items.length === 0 ? (
          <div className="panel">
            <p className="muted">No pending menu items.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {items.map((item) => (
              <div className="panel" key={item._id}>
                {item.images?.[0] && (
                  <img
                    src={item.images[0]}
                    alt={item.itemName}
                    style={{
                      width: "100%",
                      maxWidth: 260,
                      height: 170,
                      objectFit: "cover",
                      borderRadius: 10,
                    }}
                  />
                )}

                <h3>{item.itemName}</h3>
                <p>{item.description}</p>
                <p>Category: {item.category}</p>
                <p>Price: ৳{item.price}</p>
                <p>Location: {item.location}</p>
                <p>Vendor ID: {item.vendorId}</p>
                <p>
                  Status: <strong>{item.status}</strong>
                </p>

                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                    marginTop: 16,
                  }}
                >
                  <button
                    className="btn"
                    disabled={working === item._id}
                    onClick={() =>
                      updateMenuStatus(item._id, "approved")
                    }
                  >
                    {working === item._id ? "Please wait..." : "Approve"}
                  </button>

                  <button
                    className="btn"
                    style={{
                      background: "#dc2626",
                      color: "#fff",
                    }}
                    disabled={working === item._id}
                    onClick={() =>
                      updateMenuStatus(item._id, "rejected")
                    }
                  >
                    {working === item._id ? "Please wait..." : "Reject"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* User Management */}
      <section style={{ marginTop: 40 }}>
        <h2 className="section-title">User Management</h2>

        {users.length === 0 ? (
          <div className="panel">
            <p className="muted">No users found.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {users.map((user) => (
              <div
                className="panel"
                key={user._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <h3>{user.name}</h3>
                  <p className="muted">{user.email}</p>
                  <p>
                    Role: <strong>{user.role}</strong>
                  </p>
                  <p>
                    Plan: {user.subscriptionPlan || "free"}
                  </p>
                </div>

                {user.role === "customer" && (
                  <button
                    className="btn"
                    disabled={working === user._id}
                    onClick={() => promoteVendor(user._id)}
                  >
                    {working === user._id
                      ? "Please wait..."
                      : "Approve as Vendor"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
