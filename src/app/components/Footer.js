import Link from "next/link";
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="logo">
              Pizza<span style={{ color: "#ff9a55" }}>Hub.</span>
            </div>
            <p>
              Good food brings people together. Discover local favourites and
              get fresh, delicious pizza delivered to your door.
            </p>
          </div>
          <div>
            <b>Explore</b>
            <p>
              <Link href="/menu">Browse Menu</Link>
              <br />
              <Link href="/register">Become a Vendor</Link>
              <br />
              <Link href="/login">Sign In</Link>
            </p>
          </div>
          <div>
            <b>Contact</b>
            <p>
              Dhaka, Bangladesh
              <br />
              hello@pizzahub.example
              <br />
              Every day, 10 AM – 11 PM
            </p>
          </div>
        </div>
        <hr style={{ borderColor: "#51413a", margin: "35px 0 20px" }} />
        <small style={{ color: "#bba99d" }}>
          © 2026 PizzaHub. Crafted for pizza lovers.
        </small>
      </div>
    </footer>
  );
}
