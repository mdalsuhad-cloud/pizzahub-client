import Link from "next/link";
export default function Navbar() {
  return (
    <header className="container nav">
      <Link className="logo" href="/">
        Pizza<span>Hub.</span>
      </Link>
      <nav className="navlinks">
        <Link href="/">Home</Link>
        <Link href="/">Browse Menu</Link>
        <Link href="/">Sign In</Link>
        <Link className="btn" href="/">
          Join PizzaHub
        </Link>
      </nav>
    </header>
  );
}
