
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient } from "../../lib/auth-client";

export default function Register() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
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

  // GOOGLE SIGN UP
  const handleGoogleSignup = async () => {
    if (googleLoading || loading) return;

    setError("");
    setSuccess("");

    if (role !== "customer") {
      setError(
        "Google sign-up is available for customers only. Please use the vendor registration form."
      );
      return;
    }

    setGoogleLoading(true);

    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/auth/callback`,
        errorCallbackURL: `${window.location.origin}/register`,
      });
    } catch (err) {
      console.error("Google signup error:", err);

      setError(
        err.message || "Unable to sign up with Google."
      );

      setGoogleLoading(false);
    }
  };

  // EMAIL REGISTRATION
  const handleRegister = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);

    const name = String(formData.get("name") || "").trim();

    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();

    const password = String(formData.get("password") || "");

    const image = String(formData.get("image") || "").trim();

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
          ? "Vendor account created successfully! Please sign in after registration. Admin approval may be required."
          : "Customer account created successfully! Please sign in."
      );

      form.reset();
      setRole("customer");

      setTimeout(() => {
        router.replace("/login");
        router.refresh();
      }, 1500);

    } catch (err) {
      console.error("Registration error:", err);

      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // GOOGLE ICON
  const GoogleIcon = () => (
    <svg
      viewBox="0 0 48 48"
      className="h-5 w-5 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.7c3.9-3.6 6-8.8 6-14.9z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.6l-6.7-5c-1.8 1.2-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.1A20 20 0 0 0 24 44z"
      />
      <path
        fill="#FBBC05"
        d="M12.8 28.2a12 12 0 0 1 0-8.4v-5.1H5.9a20 20 0 0 0 0 18.6z"
      />
      <path
        fill="#EA4335"
        d="M24 11.6c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.9 14.7l6.9 5.1c1.6-4.7 6-8.2 11.2-8.2z"
      />
    </svg>
  );

  const isBusy = loading || googleLoading;

  return (
    <main className="min-h-screen bg-[#fffaf2] px-4 py-12">
      <div className="mx-auto max-w-lg">
        <div className="rounded-3xl border border-[#eee2d5] bg-white p-6 shadow-xl sm:p-9">

          {/* HEADER */}
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#c93627] text-3xl text-white shadow-lg">
              🍕
            </div>

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#c93627]">
              Join the table
            </span>

            <h1 className="mt-2 text-3xl font-extrabold text-[#29211e]">
              Create Your Account
            </h1>

            <p className="mt-2 text-sm text-[#81766d]">
              Join PizzaHub as a customer or restaurant owner.
            </p>
          </div>

          {/* GOOGLE SIGN UP */}
          <button
            type="button"
            onClick={handleGoogleSignup}
            disabled={isBusy || role !== "customer"}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#e5ded6] bg-white px-5 py-3.5 font-bold text-[#29211e] shadow-sm transition hover:border-[#c93627] hover:bg-[#fffaf2] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {googleLoading ? (
              <Loader2 size={21} className="animate-spin" />
            ) : (
              <GoogleIcon />
            )}

            {googleLoading
              ? "Connecting to Google..."
              : "Sign up with Google"}
          </button>

          {/* DIVIDER */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#eee2d5]" />

            <span className="text-xs font-semibold text-[#a69a90]">
              OR REGISTER WITH EMAIL
            </span>

            <div className="h-px flex-1 bg-[#eee2d5]" />
          </div>

          {/* REGISTER FORM */}
          <form className="space-y-5" onSubmit={handleRegister}>

            {/* NAME */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-bold text-[#51443c]"
              >
                Full Name
              </label>

              <input
                id="name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                disabled={isBusy}
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf2] px-4 py-3.5 text-sm outline-none transition focus:border-[#c93627] focus:ring-2 focus:ring-[#c93627]/10"
              />
            </div>

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-bold text-[#51443c]"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                required
                autoComplete="email"
                disabled={isBusy}
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf2] px-4 py-3.5 text-sm outline-none transition focus:border-[#c93627] focus:ring-2 focus:ring-[#c93627]/10"
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-bold text-[#51443c]"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                name="password"
                placeholder="Minimum 6 characters"
                required
                minLength={6}
                autoComplete="new-password"
                disabled={isBusy}
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf2] px-4 py-3.5 text-sm outline-none transition focus:border-[#c93627] focus:ring-2 focus:ring-[#c93627]/10"
              />

              <p className="mt-2 text-xs text-[#81766d]">
                At least 6 characters, one uppercase and one lowercase letter.
              </p>
            </div>

            {/* PROFILE IMAGE */}
            <div>
              <label
                htmlFor="image"
                className="mb-2 block text-sm font-bold text-[#51443c]"
              >
                Profile Image URL (Optional)
              </label>

              <input
                type="url"
                id="image"
                name="image"
                placeholder="https://example.com/profile.jpg"
                disabled={isBusy}
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf2] px-4 py-3.5 text-sm outline-none transition focus:border-[#c93627] focus:ring-2 focus:ring-[#c93627]/10"
              />

              <small className="mt-2 block text-xs text-[#81766d]">
                You can leave this field empty.
              </small>
            </div>

            {/* ROLE */}
            <div>
              <span className="mb-3 block text-sm font-bold text-[#51443c]">
                Choose Account Role
              </span>

              <div className="space-y-3">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    role === "customer"
                      ? "border-[#c93627] bg-[#fff1e7]"
                      : "border-[#eee2d5] hover:border-[#c93627]"
                  }`}
                >
                  <input
                    type="radio"
                    name="accountRole"
                    value="customer"
                    checked={role === "customer"}
                    onChange={() => setRole("customer")}
                    disabled={isBusy}
                    className="mt-1 accent-[#c93627]"
                  />

                  <span>
                    <strong className="block text-sm text-[#29211e]">
                      Customer
                    </strong>

                    <small className="text-xs text-[#81766d]">
                      Browse menus and order delicious pizza.
                    </small>
                  </span>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    role === "vendor"
                      ? "border-[#c93627] bg-[#fff1e7]"
                      : "border-[#eee2d5] hover:border-[#c93627]"
                  }`}
                >
                  <input
                    type="radio"
                    name="accountRole"
                    value="vendor"
                    checked={role === "vendor"}
                    onChange={() => setRole("vendor")}
                    disabled={isBusy}
                    className="mt-1 accent-[#c93627]"
                  />

                  <span>
                    <strong className="block text-sm text-[#29211e]">
                      Vendor (Restaurant Owner)
                    </strong>

                    <small className="text-xs text-[#81766d]">
                      Manage your restaurant and menu items.
                      Admin approval required.
                    </small>
                  </span>
                </label>
              </div>

              {role === "vendor" && (
                <p className="mt-3 rounded-lg bg-orange-50 p-3 text-xs text-orange-800">
                  Vendor registration requires admin approval.
                  Google sign-up is available for customers only.
                </p>
              )}
            </div>

            {/* ERROR */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
              >
                {error}
              </div>
            )}

            {/* SUCCESS */}
            {success && (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-700"
              >
                {success}
              </div>
            )}

            {/* SUBMIT */}
            <button
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c93627] px-5 py-3.5 font-bold text-white shadow-md transition hover:bg-[#a92b20] disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={isBusy}
            >
              {loading && (
                <Loader2 size={19} className="animate-spin" />
              )}

              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          {/* LOGIN LINK */}
          <p className="mt-7 text-center text-sm text-[#81766d]">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-extrabold text-[#c93627] hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-[#a69a90]">
          © 2026 PizzaHub. Fresh Pizza, Happy Moments.
        </p>
      </div>
    </main>
  );
}
