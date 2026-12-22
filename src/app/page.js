import Link from "next/link";
import { ArrowRight, ChefHat, Clock3, HeartHandshake } from "lucide-react";
import { pizzas, categories } from "../lib/data";
import PizzaCard from "../components/PizzaCard";
export default function Home() {
  return (
    <main>
      <div className="container">
        <section className="hero">
          <div>
            <div className="eyebrow">Made with love. Baked to perfection.</div>
            <h1>Hot & fresh pizza, delivered to your door.</h1>
            <p>
              From timeless classics to bold new favourites, discover delicious
              pizza from restaurants around your neighbourhood.
            </p>
            <div className="hero-actions">
              <Link className="btn" href="/menu">
                Explore the menu <ArrowRight size={17} />
              </Link>
              <Link className="btn btn-light" href="/register">
                Partner with us
              </Link>
            </div>
          </div>
        </section>
      </div>
      <section className="section">
        <div className="container">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "end",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            <div>
              <div className="eyebrow">The crowd favourites</div>
              <h2 className="section-title">A slice of something special.</h2>
              <p className="muted">A few delicious picks to get you started.</p>
            </div>
            <Link className="btn btn-light" href="/menu">
              View all pizzas ↗
            </Link>
          </div>
          <div className="grid" style={{ marginTop: 30 }}>
            {pizzas.slice(0, 6).map((p) => (
              <PizzaCard key={p.id} pizza={p} />
            ))}
          </div>
        </div>
      </section>
      <section className="section" style={{ background: "#fff3e8" }}>
        <div className="container">
          <div className="eyebrow">Find your favourite</div>
          <h2 className="section-title">Explore by craving.</h2>
          <div className="category-grid" style={{ marginTop: 28 }}>
            {categories.slice(1).map((c, i) => (
              <Link
                className="category"
                href={`/menu?category=${encodeURIComponent(c)}`}
                key={c}
              >
                <span style={{ fontSize: 25, marginRight: 12 }}>
                  {["🍕", "🥬", "🥓", "✨", "🧄", "🥤"][i]}
                </span>
                {c} <span style={{ float: "right" }}>↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="eyebrow">Why choose PizzaHub?</div>
          <h2 className="section-title">More than a pizza run.</h2>
          <div className="feature-grid">
            <div className="feature">
              <div className="feature-icon">🍅</div>
              <h3>Fresh ingredients</h3>
              <p className="muted">
                Made-to-order meals with carefully selected ingredients.
              </p>
            </div>
            <div className="feature">
              <div className="feature-icon">🛵</div>
              <h3>Local favourites</h3>
              <p className="muted">
                Discover independent restaurants and hidden gems near you.
              </p>
            </div>
            <div className="feature">
              <div className="feature-icon">💛</div>
              <h3>Made for sharing</h3>
              <p className="muted">
                Easy discovery and ordering for every pizza-loving moment.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section
        className="section"
        style={{ background: "#2b211e", color: "white" }}
      >
        <div className="container" style={{ textAlign: "center" }}>
          <div className="eyebrow" style={{ color: "#ffb16e" }}>
            How PizzaHub works
          </div>
          <h2 className="section-title">
            Your next favourite is three steps away.
          </h2>
          <div className="feature-grid">
            <div>
              <div style={{ fontSize: 34 }}>🔎</div>
              <h3>01. Discover</h3>
              <p style={{ color: "#c7b9ad" }}>
                Explore local menus and find your perfect slice.
              </p>
            </div>
            <div>
              <div style={{ fontSize: 34 }}>🧾</div>
              <h3>02. Place your order</h3>
              <p style={{ color: "#c7b9ad" }}>
                Choose your pizza and share delivery details.
              </p>
            </div>
            <div>
              <div style={{ fontSize: 34 }}>🍕</div>
              <h3>03. Enjoy</h3>
              <p style={{ color: "#c7b9ad" }}>
                Get comfortable. Something delicious is on its way.
              </p>
            </div>
          </div>
          <Link className="btn" href="/menu" style={{ marginTop: 30 }}>
            Find your pizza <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}
