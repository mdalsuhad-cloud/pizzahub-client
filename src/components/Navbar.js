
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  X,
  ShoppingCart,
  UserCircle,
  LayoutDashboard,
  ClipboardList,
  LogOut,
  ChevronDown,
  Home,
  Pizza,
  Loader2,
  User,
} from "lucide-react";

import { authClient } from "../lib/auth-client";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const { cartCount } = useCart();

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileRef = useRef(null);

  const user = session?.user || null;
  const role = user?.role || "customer";

  const userName = user?.name || "My Account";
  const userEmail = user?.email || "";
  const userImage = user?.image || "";

  const dashboardLinks = {
    admin: {
      href: "/admin",
      label: "Admin Dashboard",
    },
    vendor: {
      href: "/vendor",
      label: "Vendor Dashboard",
    },
    customer: {
      href: "/dashboard",
      label: "My Dashboard",
    },
  };

  const dashboard = dashboardLinks[role] || dashboardLinks.customer;

  // Close profile dropdown when clicking outside.
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // Close mobile menu when authentication changes.
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [user?.id]);

  const closeMenus = () => {
    setMobileOpen(false);
    setProfileOpen(false);
  };

  // Logout.
  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      closeMenus();

      await authClient.signOut();

      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const navLinkClass =
    "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-[#51443c] transition hover:bg-[#fff1e7] hover:text-[#c93627]";

  const mobileLinkClass =
    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#51443c] transition hover:bg-[#fff1e7] hover:text-[#c93627]";

  // Desktop Cart Button
  const DesktopCart = () => (
    <Link
      href="/cart"
      className="relative inline-flex items-center gap-2 rounded-full border border-[#eee2d5] bg-white px-4 py-2.5 text-sm font-bold text-[#51443c] transition hover:border-[#c93627] hover:bg-[#fff1e7] hover:text-[#c93627]"
    >
      <ShoppingCart size={18} />
      Cart

      {cartCount > 0 && (
        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c93627] px-1 text-[11px] font-bold text-white shadow-sm">
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      )}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-[#eee2d5] bg-[#fffaf2]/95 shadow-sm backdrop-blur-md">
      <nav className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* BRAND */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-2"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#c93627] text-white shadow-md">
            <Pizza size={25} />
          </div>

          <div>
            <span className="block text-xl font-extrabold tracking-tight text-[#29211e]">
              Pizza<span className="text-[#c93627]">Hub</span>
            </span>

            <span className="hidden text-[10px] font-semibold tracking-[0.18em] text-[#81766d] sm:block">
              FRESH PIZZA, HAPPY MOMENTS
            </span>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-1 lg:flex">
          <Link href="/" className={navLinkClass}>
            <Home size={17} />
            Home
          </Link>

          <Link href="/menu" className={navLinkClass}>
            <Pizza size={17} />
            Menu
          </Link>

          {/* Role Dashboard */}
          {user && (
            <Link
              href={dashboard.href}
              className={navLinkClass}
            >
              <LayoutDashboard size={17} />
              Dashboard
            </Link>
          )}
        </div>

        {/* DESKTOP AUTH / PROFILE */}
        <div className="hidden items-center gap-3 lg:flex">
          {isPending ? (
            <Loader2
              size={22}
              className="animate-spin text-[#c93627]"
            />
          ) : user ? (
            <>
              {/* Customer Cart beside Profile */}
              {role === "customer" && <DesktopCart />}

              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() =>
                    setProfileOpen((prev) => !prev)
                  }
                  aria-expanded={profileOpen}
                  className="flex items-center gap-2 rounded-full border border-[#eee2d5] bg-white py-1.5 pl-1.5 pr-3 transition hover:border-[#c93627]"
                >
                  {userImage ? (
                    <img
                      src={userImage}
                      alt={userName}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fff1e7] text-[#c93627]">
                      <UserCircle size={23} />
                    </div>
                  )}

                  <span className="max-w-[110px] truncate text-sm font-bold text-[#29211e]">
                    {userName}
                  </span>

                  <ChevronDown
                    size={16}
                    className={`text-[#81766d] transition ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full mt-3 w-72 overflow-hidden rounded-2xl border border-[#eee2d5] bg-white shadow-xl">

                    {/* Profile Information */}
                    <div className="border-b border-[#eee2d5] bg-[#fffaf2] p-4">
                      <div className="flex items-center gap-3">
                        {userImage ? (
                          <img
                            src={userImage}
                            alt={userName}
                            className="h-11 w-11 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#fff1e7] text-[#c93627]">
                            <UserCircle size={27} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-[#29211e]">
                            {userName}
                          </p>

                          <p className="truncate text-xs text-[#81766d]">
                            {userEmail}
                          </p>
                        </div>
                      </div>

                      <span className="mt-3 inline-flex rounded-full bg-[#fff1e7] px-3 py-1 text-xs font-bold capitalize text-[#c93627]">
                        {role}
                      </span>
                    </div>

                    {/* Profile Links */}
                    <div className="p-2">
                      <Link
                        href={dashboard.href}
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#51443c] transition hover:bg-[#fff1e7] hover:text-[#c93627]"
                      >
                        <LayoutDashboard size={18} />
                        {dashboard.label}
                      </Link>

                      {role === "customer" && (
                        <Link
                          href="/dashboard/orders"
                          onClick={closeMenus}
                          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#51443c] transition hover:bg-[#fff1e7] hover:text-[#c93627]"
                        >
                          <ClipboardList size={18} />
                          My Orders
                        </Link>
                      )}

                      {role === "customer" && (
                        <Link
                          href="/cart"
                          onClick={closeMenus}
                          className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-[#51443c] transition hover:bg-[#fff1e7] hover:text-[#c93627]"
                        >
                          <span className="flex items-center gap-3">
                            <ShoppingCart size={18} />
                            My Cart
                          </span>

                          {cartCount > 0 && (
                            <span className="rounded-full bg-[#c93627] px-2 py-1 text-xs font-bold text-white">
                              {cartCount}
                            </span>
                          )}
                        </Link>
                      )}
                    </div>

                    {/* Logout */}
                    <div className="border-t border-[#eee2d5] p-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {loggingOut ? (
                          <Loader2
                            size={18}
                            className="animate-spin"
                          />
                        ) : (
                          <LogOut size={18} />
                        )}

                        {loggingOut
                          ? "Signing out..."
                          : "Logout"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Cart beside Login */}
              <DesktopCart />

              <Link
                href="/login"
                className="rounded-full px-5 py-2.5 text-sm font-bold text-[#51443c] transition hover:bg-[#fff1e7] hover:text-[#c93627]"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-[#c93627] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#a92b20]"
              >
                Join Us
              </Link>
            </>
          )}
        </div>

        {/* MOBILE ACTIONS */}
        <div className="flex items-center gap-2 lg:hidden">
          {(!user || role === "customer") && (
            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#eee2d5] bg-white text-[#29211e] transition hover:border-[#c93627] hover:text-[#c93627]"
            >
              <ShoppingCart size={20} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c93627] px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#eee2d5] bg-white text-[#29211e] transition hover:border-[#c93627] hover:text-[#c93627]"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}
      {mobileOpen && (
        <div className="border-t border-[#eee2d5] bg-[#fffaf2] px-4 py-4 shadow-lg lg:hidden">
          <div className="mx-auto max-w-7xl space-y-2">

            <Link
              href="/"
              onClick={closeMenus}
              className={mobileLinkClass}
            >
              <Home size={19} />
              Home
            </Link>

            <Link
              href="/menu"
              onClick={closeMenus}
              className={mobileLinkClass}
            >
              <Pizza size={19} />
              Menu
            </Link>

            {(!user || role === "customer") && (
              <Link
                href="/cart"
                onClick={closeMenus}
                className={mobileLinkClass}
              >
                <ShoppingCart size={19} />
                My Cart

                {cartCount > 0 && (
                  <span className="ml-auto rounded-full bg-[#c93627] px-2.5 py-1 text-xs font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {user && (
              <>
                <Link
                  href={dashboard.href}
                  onClick={closeMenus}
                  className={mobileLinkClass}
                >
                  <LayoutDashboard size={19} />
                  {dashboard.label}
                </Link>

                {role === "customer" && (
                  <Link
                    href="/dashboard/orders"
                    onClick={closeMenus}
                    className={mobileLinkClass}
                  >
                    <ClipboardList size={19} />
                    My Orders
                  </Link>
                )}

                <div className="my-3 border-t border-[#eee2d5]" />

                {/* Mobile User Info */}
                <div className="flex items-center gap-3 rounded-xl bg-white p-3">
                  {userImage ? (
                    <img
                      src={userImage}
                      alt={userName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#fff1e7] text-[#c93627]">
                      <User size={22} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-[#29211e]">
                      {userName}
                    </p>

                    <p className="truncate text-xs text-[#81766d]">
                      {userEmail}
                    </p>

                    <p className="mt-1 text-xs font-bold capitalize text-[#c93627]">
                      {role}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  {loggingOut ? (
                    <Loader2
                      size={19}
                      className="animate-spin"
                    />
                  ) : (
                    <LogOut size={19} />
                  )}

                  {loggingOut ? "Signing out..." : "Logout"}
                </button>
              </>
            )}

            {!isPending && !user && (
              <div className="grid grid-cols-2 gap-3 pt-3">
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className="rounded-full border border-[#eee2d5] bg-white px-4 py-3 text-center text-sm font-bold text-[#29211e] transition hover:border-[#c93627]"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenus}
                  className="rounded-full bg-[#c93627] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[#a92b20]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
