import React from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

export const metadata = {
  title: "PizzaHub | Fresh Pizza, Happy Moments",
  description: "Discover handcrafted pizza from local restaurants on PizzaHub.",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer />
      
      </body>
    </html>
  );
}