
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";

export default function Register() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [role, setRole] = useState("customer");

  const validatePassword = (password) => {
    return (
      password.length >= 6 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password)
    );
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);

    const name = formData.get("name")?.trim() || "";
    const email = formData.get("email")?.trim().toLowerCase() || "";
    const password = formData.get("password") || "";
    const image = formData.get("image")?.trim() || "";

    setError("");
    setSuccess("");

    if (name.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!["customer", "vendor"].includes(role)) {
      setError("Please select a valid account role.");
      return;
    }

    if (!validatePassword(password)) {
      setError(
        "Password must contain at least 6 characters, one uppercase and one lowercase letter."
      );
      return;
    }

    if (image) {
      try {
        const imageUrl = new URL(image);

        if (imageUrl.protocol !== "https:") {
          setError("Profile image URL must use HTTPS.");
          return;
        }
      } catch {
        setError("Please enter a valid profile image URL.");
        return;
      }
    }

    setLoading(true);

    try {
      const result = await authClient.signUp.email({
        name,
        email,
        password,
        image: image || undefined,
        requestedRole: role,
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Registration failed."
        );
      }

      setSuccess(
        role === "vendor"
          ? "Vendor account created successfully! Please sign in after registration."
          : "Customer account created successfully! Please sign in."
      );

      form.reset();
      setRole("customer");

      // Sign Up-এর পর Login page-এ পাঠাবে
      // এখানে কোনো dashboard auto redirect নেই
      setTimeout(() => {
        router.replace("/login");
      }, 1200);

    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container section">
      <div
        className="panel"
        style={{ maxWidth: 520, margin: "auto" }}
      >
        <div className="eyebrow">Join the table</div>

        <h1 className="section-title">
          Create your account.
        </h1>

        <p className="muted">
          Join PizzaHub as a customer or restaurant owner.
        </p>

        <form className="form" onSubmit={handleRegister}>
          <label className="field">
            <span>Full Name</span>

            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
            />
          </label>

          <label className="field">
            <span>Email Address</span>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              required
              autoComplete="email"
            />
          </label>

          <label className="field">
            <span>Password</span>

            <input
              type="password"
              name="password"
              placeholder="Minimum 6 characters"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>

          <p className="muted" style={{ fontSize: 12 }}>
            Password must contain at least 6 characters,
            one uppercase letter and one lowercase letter.
          </p>

          <div className="field">
            <label htmlFor="image">
              Profile Image URL (Optional)
            </label>

            <input
              type="url"
              id="image"
              name="image"
              placeholder="https://example.com/profile.jpg"
            />

            <small className="muted">
              Paste your profile image link. You can leave this empty.
            </small>
          </div>

          <div className="field">
            <span>Choose Account Role</span>

            <label className="role-option">
              <input
                type="radio"
                name="accountRole"
                value="customer"
                checked={role === "customer"}
                onChange={() => setRole("customer")}
              />

              <span>
                <strong>Customer</strong>
                <small>
                  Browse menus and order delicious pizza.
                </small>
              </span>
            </label>

            <label className="role-option">
              <input
                type="radio"
                name="accountRole"
                value="vendor"
                checked={role === "vendor"}
                onChange={() => setRole("vendor")}
              />

              <span>
                <strong>Vendor (Restaurant Owner)</strong>
                <small>
                  Manage your restaurant and menu items.
                  Admin approval required.
                </small>
              </span>
            </label>
          </div>

          {error && (
            <p className="notice error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="notice success" role="status">
              {success}
            </p>
          )}

          <button
            className="btn"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="muted" style={{ marginTop: 20 }}>
          Already registered?{" "}
          <Link
            href="/login"
            style={{
              color: "var(--red)",
              fontWeight: 700,
            }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
