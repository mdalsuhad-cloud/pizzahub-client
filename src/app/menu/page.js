
"use client";

import { useEffect, useMemo, useState } from "react";
import { categories } from "../../lib/data";
import PizzaCard from "../../components/PizzaCard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function Menu() {
  const [pizzas, setPizzas] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("All locations");
  const [sort, setSort] = useState("featured");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadPizzas() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/menu`, {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load pizzas.");
        }

        if (!ignore) {
          setPizzas(Array.isArray(result.data) ? result.data : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to connect to the server.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadPizzas();

    return () => {
      ignore = true;
    };
  }, []);

  const filtered = useMemo(() => {
    let result = pizzas.filter((pizza) => {
      const name = (pizza.itemName || pizza.name || "").toLowerCase();
      const pizzaCategory = pizza.category || "";
      const pizzaLocation = pizza.location || "";

      return (
        (category === "All" || pizzaCategory === category) &&
        name.includes(search.toLowerCase()) &&
        (location === "All locations" ||
          pizzaLocation.toLowerCase().includes(location.toLowerCase()))
      );
    });

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return result;
  }, [pizzas, search, category, location, sort]);

  return (
    <main className="container">
      <div className="page-head">
        <div className="eyebrow">The PizzaHub menu</div>

        <h1 className="section-title">
          Find your perfect slice.
        </h1>

        <p className="muted" style={{ fontSize: 12 }}>
          Explore the menu and discover something delicious.
        </p>
      </div>

      <div className="filters">
        <input
          className="field"
          placeholder="Search pizza name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="field"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All</option>
          {categories
            .filter((c) => c !== "All")
            .map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
        </select>

        <select
          className="field"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        >
          <option value="All locations">All locations</option>
          <option value="Dhaka">Dhaka</option>
          <option value="Dhanmondi">Dhanmondi</option>
          <option value="Mirpur">Mirpur</option>
          <option value="Uttara">Uttara</option>
          <option value="Banani">Banani</option>
          <option value="Gulshan">Gulshan</option>
        </select>

        <select
          className="field"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="featured">Featured</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>

      {loading ? (
        <div className="panel" style={{ textAlign: "center" }}>
          Loading pizzas...
        </div>
      ) : error ? (
        <div className="panel" style={{ textAlign: "center" }}>
          <p>{error}</p>
          <button
            className="btn"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid" style={{ marginBottom: 70 }}>
          {filtered.map((pizza) => (
            <PizzaCard
              key={pizza._id}
              pizza={pizza}
            />
          ))}
        </div>
      ) : (
        <div
          className="panel"
          style={{ textAlign: "center", marginBottom: 70 }}
        >
          No approved pizzas found. Try another search.
        </div>
      )}
    </main>
  );
}
