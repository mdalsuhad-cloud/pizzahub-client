
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";
import { Chrome, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  // Role-based redirect
  const redirectUser = (user) => {
    if (!user) {
      throw new Error("Could not verify login session.");
    }

    let destination = "/dashboard";

    if (user.role === "customer") {
      destination = "/customer/dashboard";
    } else if (user.role === "vendor") {
      destination = "/dashboard";
    } else if (user.role === "admin") {
      destination = "/dashboard";
    } else {
      throw new Error(
        "Your account role is not recognized. Please contact support."
      );
    }

    router.replace(destination);
    router.refresh();
  };

  // Email and Password Login
  const handleLogin = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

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

      redirectUser(sessionResult.data.user);
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  // Google Login
  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError("");

    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/auth/callback`,
        errorCallbackURL: `${window.location.origin}/login`,
      });
    } catch (err) {
      console.error("Google login error:", err);
      setError(err.message || "Google login failed.");
      setGoogleLoading(false);
    }
  };

  const isLoading = loading || googleLoading;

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

        {/* Google Login */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="btn"
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "10px",
            background: "#fff",
            color: "#333",
            border: "1px solid #ddd",
            marginBottom: "20px",
          }}
        >
          {googleLoading ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <Chrome size={20} />
          )}

          {googleLoading
            ? "Connecting to Google..."
            : "Continue with Google"}
        </button>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <div style={{ flex: 1, height: "1px", background: "#ddd" }} />

          <span style={{ color: "#777", fontSize: "13px" }}>
            OR CONTINUE WITH EMAIL
          </span>

          <div style={{ flex: 1, height: "1px", background: "#ddd" }} />
        </div>

        {/* Email Login */}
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
              disabled={isLoading}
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
              disabled={isLoading}
            />
          </div>

          <button
            className="btn"
            type="submit"
            disabled={isLoading}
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
