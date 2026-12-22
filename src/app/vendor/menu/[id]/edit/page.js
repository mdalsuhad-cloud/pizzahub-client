
    "use client";

    import { useCallback, useEffect, useState } from "react";
    import Link from "next/link";
    import { useParams, useRouter } from "next/navigation";
    import {
    ArrowLeft,
    Save,
    Loader2,
    AlertCircle,
    CheckCircle2,
    Pizza,
    MapPin,
    Tag,
    DollarSign,
    FileText,
    ImagePlus,
    } from "lucide-react";
    import { authClient } from "../../../../../lib/auth-client";

    const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    const initialForm = {
    itemName: "",
    category: "",
    description: "",
    price: "",
    location: "",
    images: "",
    };

    export default function EditMenuItemPage() {
    const router = useRouter();
    const params = useParams();
    const id = params?.id;

    const { data: session, isPending } = authClient.useSession();

    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadItem = useCallback(async () => {
        if (!id) return;

        setLoading(true);
        setError("");

        try {
        const response = await fetch(
            `${API_URL}/api/menu/vendor/mine/${id}`,
            {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.data) {
            throw new Error(result.message || "Could not load menu item.");
        }

        const item = result.data;

        setForm({
            itemName: item.itemName || "",
            category: item.category || "",
            description: item.description || "",
            price: item.price ?? "",
            location: item.location || "",
            images: Array.isArray(item.images)
            ? item.images.join("\n")
            : "",
        });
        } catch (err) {
        setError(err.message || "Something went wrong.");
        } finally {
        setLoading(false);
        }
    }, [id]);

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

        loadItem();
    }, [session, isPending, router, loadItem]);

    const updateField = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const getImages = () =>
        form.images
        .split("\n")
        .map((image) => image.trim())
        .filter(Boolean);

    const validateForm = () => {
        if (form.itemName.trim().length < 3) {
        return "Pizza name must contain at least 3 characters.";
        }

        if (!form.category.trim()) {
        return "Please select a category.";
        }

        if (form.description.trim().length < 10) {
        return "Description must contain at least 10 characters.";
        }

        if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
        return "Please enter a valid price greater than 0.";
        }

        if (!form.location.trim()) {
        return "Please enter your business location.";
        }

        const images = getImages();

        if (images.length > 10) {
        return "You can add a maximum of 10 image URLs.";
        }

        if (images.some((image) => !/^https?:\/\/\S+$/i.test(image))) {
        return "Please enter valid HTTP or HTTPS image URLs.";
        }

        return "";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        const validationError = validateForm();

        if (validationError) {
        setError(validationError);
        return;
        }

        setSubmitting(true);

        try {
        const payload = {
            itemName: form.itemName.trim(),
            category: form.category.trim(),
            description: form.description.trim(),
            price: Number(form.price),
            location: form.location.trim(),
            images: getImages(),
        };

        const response = await fetch(`${API_URL}/api/menu/${id}`, {
            method: "PUT",
            credentials: "include",
            headers: {
            "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Could not update menu item.");
        }

        setSuccess(
            result.message || "Item updated and submitted for approval."
        );

        setTimeout(() => {
            router.push("/vendor/menu");
            router.refresh();
        }, 1400);
        } catch (err) {
        setError(err.message || "Something went wrong.");
        } finally {
        setSubmitting(false);
        }
    };

    if (
        isPending ||
        !session?.user ||
        session.user.role !== "vendor" ||
        loading
    ) {
        return (
        <main className="flex min-h-screen items-center justify-center bg-[#FBF9F5]">
            <div className="text-center">
            <Loader2
                size={32}
                className="mx-auto animate-spin text-[#A94330]"
            />
            <p className="mt-3 text-sm text-stone-500">
                Loading menu item...
            </p>
            </div>
        </main>
        );
    }

    if (error && !form.itemName) {
        return (
        <main className="flex min-h-screen items-center justify-center bg-[#FBF9F5] px-4">
            <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-7 text-center">
            <AlertCircle size={35} className="mx-auto text-red-500" />
            <h1 className="mt-4 font-serif text-xl font-bold">
                Unable to load item
            </h1>
            <p className="mt-2 text-sm text-stone-500">{error}</p>

            <div className="mt-5 flex justify-center gap-3">
                <button
                onClick={loadItem}
                className="rounded-lg bg-[#A94330] px-4 py-2.5 text-sm font-semibold text-white"
                >
                Try Again
                </button>
                <Link
                href="/vendor/menu"
                className="rounded-lg border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-600"
                >
                Go Back
                </Link>
            </div>
            </div>
        </main>
        );
    }

    const images = getImages();

    return (
        <main className="min-h-screen bg-[#FBF9F5] px-4 py-8 text-[#292D35] sm:px-7 lg:px-10">
        <div className="mx-auto max-w-4xl">
            <Link
            href="/vendor/menu"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-[#A44834]"
            >
            <ArrowLeft size={17} />
            Back to My Menu Items
            </Link>

            <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[2px] text-[#A44834]">
                Vendor Workspace
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
                Edit Menu Item
            </h1>
            <p className="mt-2 text-sm leading-6 text-stone-500">
                Update your pizza details and submit the changes for admin review.
            </p>
            </div>

            {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
            </div>
            )}

            {success && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                <p>{success}</p>
            </div>
            )}

            <form
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-2xl border border-[#EAE5DE] bg-white shadow-sm"
            >
            <div className="flex items-center gap-3 border-b border-stone-100 px-5 py-5 sm:px-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8EEE5] text-[#A44834]">
                <Pizza size={23} />
                </span>
                <div>
                <h2 className="font-serif text-xl font-bold">
                    Update Pizza Information
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                    Edit the fields you want to change.
                </p>
                </div>
            </div>

            <div className="space-y-6 p-5 sm:p-7">
                <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label className="mb-2 block text-sm font-semibold">
                    Pizza Name *
                    </label>
                    <div className="relative">
                    <Pizza
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                        name="itemName"
                        value={form.itemName}
                        onChange={updateField}
                        required
                        minLength={3}
                        maxLength={100}
                        placeholder="Pizza name"
                        className="w-full rounded-xl border border-stone-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#A94330]"
                    />
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold">
                    Category *
                    </label>
                    <div className="relative">
                    <Tag
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <select
                        name="category"
                        value={form.category}
                        onChange={updateField}
                        required
                        className="w-full appearance-none rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#A94330]"
                    >
                        <option value="">Select category</option>
                        <option value="Classic">Classic</option>
                        <option value="Cheese">Cheese</option>
                        <option value="Chicken">Chicken</option>
                        <option value="Beef">Beef</option>
                        <option value="Vegetarian">Vegetarian</option>
                        <option value="Seafood">Seafood</option>
                        <option value="Special">Special</option>
                    </select>
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold">
                    Price (BDT) *
                    </label>
                    <div className="relative">
                    <DollarSign
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                        name="price"
                        type="number"
                        value={form.price}
                        onChange={updateField}
                        required
                        min="0.01"
                        step="0.01"
                        placeholder="Price"
                        className="w-full rounded-xl border border-stone-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#A94330]"
                    />
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-semibold">
                    Business Location *
                    </label>
                    <div className="relative">
                    <MapPin
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                        name="location"
                        value={form.location}
                        onChange={updateField}
                        required
                        placeholder="Your business location"
                        className="w-full rounded-xl border border-stone-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#A94330]"
                    />
                    </div>
                </div>
                </div>

                <div>
                <label className="mb-2 block text-sm font-semibold">
                    Description *
                </label>
                <div className="relative">
                    <FileText
                    size={17}
                    className="absolute left-3 top-4 text-stone-400"
                    />
                    <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={5}
                    placeholder="Describe your pizza..."
                    className="w-full resize-y rounded-xl border border-stone-200 py-3 pl-10 pr-4 text-sm leading-6 outline-none focus:border-[#A94330]"
                    />
                </div>
                <p className="mt-1 text-right text-xs text-stone-400">
                    {form.description.length}/2000
                </p>
                </div>

                <div className="border-t border-stone-100 pt-6">
                <div className="mb-3 flex items-center gap-2">
                    <ImagePlus size={19} className="text-[#A44834]" />
                    <label className="text-sm font-bold">
                    Pizza Image URLs
                    </label>
                </div>

                <p className="mb-3 text-xs leading-5 text-stone-500">
                    One direct HTTP or HTTPS image URL per line. Maximum 10 images.
                </p>

                <textarea
                    name="images"
                    value={form.images}
                    onChange={updateField}
                    rows={4}
                    placeholder="https://example.com/pizza-image.jpg"
                    className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-[#A94330]"
                />

                <p className="mt-2 text-xs text-stone-400">
                    {images.length}/10 image URLs
                </p>

                {images.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {images.map((image, index) => (
                        <div
                        key={`${image}-${index}`}
                        className="overflow-hidden rounded-xl border border-stone-200"
                        >
                        <img
                            src={image}
                            alt={`Pizza preview ${index + 1}`}
                            className="h-28 w-full object-cover"
                            onError={(event) => {
                            event.currentTarget.style.opacity = "0.25";
                            }}
                        />
                        <p className="truncate px-2 py-2 text-xs text-stone-500">
                            Image {index + 1}
                        </p>
                        </div>
                    ))}
                    </div>
                )}
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-start gap-3">
                    <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-amber-700"
                    />
                    <div>
                    <p className="text-sm font-bold text-amber-900">
                        Approval status will reset
                    </p>
                    <p className="mt-1 text-xs leading-5 text-amber-800">
                        After updating this item, its status will become Pending and it will need admin approval again before appearing in the public menu.
                    </p>
                    </div>
                </div>
                </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-stone-100 bg-[#FFFCF8] px-5 py-5 sm:flex-row sm:justify-end sm:px-7">
                <Link
                href="/vendor/menu"
                className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white px-6 py-3 text-sm font-semibold text-stone-600 hover:bg-stone-50"
                >
                Cancel
                </Link>

                <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A94330] px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#913825] disabled:cursor-not-allowed disabled:opacity-60"
                >
                {submitting ? (
                    <>
                    <Loader2 size={17} className="animate-spin" />
                    Updating...
                    </>
                ) : (
                    <>
                    <Save size={18} />
                    Save Changes
                    </>
                )}
                </button>
            </div>
            </form>

            <p className="mt-6 text-center text-xs text-stone-400">
            © 2026 PizzaHub. Made for the neighborhood.
            </p>
        </div>
        </main>
    );
    }
