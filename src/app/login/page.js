
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";

export default function LoginPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);

    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();

    const password = String(formData.get("password") || "");

    setLoading(true);
    setError("");

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Login failed."
        );
      }

      const sessionResult = await authClient.getSession();

      if (
        sessionResult.error ||
        !sessionResult.data?.user
      ) {
        throw new Error(
          "Could not verify login session."
        );
      }

      const user = sessionResult.data.user;

      let destination = "/customer/dashboard";

      if (user.role === "admin") {
        destination = "/dashboard";
      } else if (user.role === "vendor") {
        destination = "/dashboard";
      } else if (user.role === "customer") {
        destination = "/dashboard";
      } else {
        throw new Error(
          "Your account role is not recognized. Please contact support."
        );
      }

      router.replace(destination);
      router.refresh();

    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container section">
      <div
        className="panel"
        style={{
          maxWidth: "450px",
          margin: "50px auto",
          padding: "30px",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            marginBottom: "10px",
          }}
        >
          Welcome Back
        </h1>

        <p
          style={{
            textAlign: "center",
            marginBottom: "25px",
          }}
        >
          Sign in to your PizzaHub account
        </p>

        {error && (
          <div className="notice error">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="field">
            <label htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              autoComplete="email"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          <button
            className="btn"
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              marginTop: "15px",
            }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            marginTop: "20px",
          }}
        >
          Don't have an account?{" "}
          <Link href="/register">Sign Up</Link>
        </p>
      </div>
    </main>
  );
}
