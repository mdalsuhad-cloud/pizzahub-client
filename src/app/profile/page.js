
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  UserCircle,
  Camera,
  Save,
  Loader2,
  ShieldCheck,
  Crown,
} from "lucide-react";
import { authClient } from "../../lib/auth-client";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "");
      setImage(session.user.image || "");
    }
  }, [session]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const result = await authClient.updateUser({
        name: name.trim(),
        image: image.trim() || null,
      });

      if (result?.error) {
        throw new Error(result.error.message || "Profile update failed.");
      }

      await authClient.getSession();
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFAF2]">
        <Loader2 className="animate-spin text-[#C93627]" size={32} />
      </div>
    );
  }

  if (!session?.user) {
    router.push("/login");
    return null;
  }

  const user = session.user;
  const initial = (name || user.name || "U").charAt(0).toUpperCase();

  return (
    <main className="min-h-screen bg-[#FFFAF2] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          href={user.role === "vendor" ? "/vendor" : "/dashboard"}
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-[#C93627]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="overflow-hidden rounded-3xl border border-[#EEE2D5] bg-white shadow-sm">
          <div className="bg-gradient-to-r from-[#C93627] to-[#F28B35] px-6 py-8 text-white sm:px-9">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                <UserCircle size={30} />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold">Profile Settings</h1>
                <p className="mt-1 text-sm text-white/85">
                  Manage your PizzaHub account information.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7 p-6 sm:p-9">
            <div>
              <h2 className="text-lg font-bold text-[#292D35]">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                Update your profile details below.
              </p>
            </div>

            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#E8D8C8] bg-[#FFFAF2] p-6">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#F3DFCA] text-3xl font-bold text-[#A94A35] shadow-sm">
                {image ? (
                  <img
                    src={image}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initial
                )}
              </div>
              <div className="text-center">
                <p className="font-bold text-[#292D35]">Profile Photo</p>
                <p className="mt-1 text-xs text-stone-500">
                  Provide a public image URL below.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#292D35]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={80}
                  className="w-full rounded-xl border border-[#E8DED3] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C93627] focus:ring-2 focus:ring-[#C93627]/10"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#292D35]">
                  Profile Image URL
                </label>
                <div className="relative">
                  <Camera
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                  />
                  <input
                    type="url"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="w-full rounded-xl border border-[#E8DED3] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#C93627] focus:ring-2 focus:ring-[#C93627]/10"
                    placeholder="https://example.com/profile.jpg"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#292D35]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={user.email || ""}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-[#E8DED3] bg-stone-50 px-4 py-3 text-sm text-stone-500 outline-none"
                />
                <p className="mt-2 text-xs text-stone-400">
                  Email address cannot be changed here.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EEE2D5] bg-[#FFFAF2] p-5">
              <h3 className="mb-4 font-bold text-[#292D35]">
                Account Information
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm text-stone-500">
                    <ShieldCheck size={17} />
                    Account Type
                  </span>
                  <span className="rounded-full bg-[#FCE8DF] px-3 py-1 text-xs font-bold capitalize text-[#A94A35]">
                    {user.role || "Customer"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm text-stone-500">
                    <Crown size={17} />
                    Subscription
                  </span>
                  <span className="text-sm font-bold capitalize text-[#292D35]">
                    {user.subscriptionPlan || "Free"}
                  </span>
                </div>
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {message && (
              <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
                {message}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-[#EEEAE4] pt-6 sm:flex-row sm:justify-end">
              <Link
                href={user.role === "vendor" ? "/vendor" : "/dashboard"}
                className="rounded-xl border border-[#E8DED3] px-6 py-3 text-center text-sm font-bold text-stone-600 transition hover:bg-stone-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading || !name.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C93627] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#A92D21] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
