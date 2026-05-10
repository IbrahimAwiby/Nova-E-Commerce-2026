import {
  Sparkles,
  Heart,
  Github,
  Twitter,
  Instagram,
  Mail,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

export const Footer = () => (
  <footer className="border-t border-border bg-card/50 mt-16">
    <div className="container px-4 py-10 md:py-12">
      <div className="grid gap-8 grid-cols-2 md:grid-cols-5">
        {/* Brand */}
        <div className="col-span-2 md:col-span-2">
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-xl mb-3"
          >
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
              NOVA
            </span>
          </Link>
          <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
            Discover premium products curated for the modern lifestyle. Quality,
            design, and sustainability in every purchase.
          </p>
          <div className="flex gap-2 mt-4">
            {[Instagram, Twitter, Github, Mail].map((Icon, i) => (
              <Button
                key={i}
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-full border-border hover:bg-accent"
              >
                <Icon className="h-3.5 w-3.5" />
              </Button>
            ))}
          </div>
        </div>

        {/* Shop */}
        <div>
          <h4 className="font-semibold text-foreground mb-3 text-sm">Shop</h4>
          <ul className="space-y-2">
            {[
              { to: "/products", label: "All Products" },
              { to: "/products?sort=newest", label: "New Arrivals" },
              { to: "/products?sort=price_asc", label: "Best Deals" },
              { to: "/categories", label: "Categories" },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Account */}
        <div>
          <h4 className="font-semibold text-foreground mb-3 text-sm">
            Account
          </h4>
          <ul className="space-y-2">
            {[
              { to: "/account", label: "My Account" },
              { to: "/orders", label: "Orders" },
              { to: "/wishlist", label: "Wishlist" },
              { to: "/cart", label: "Cart" },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="font-semibold text-foreground mb-3 text-sm">
            Support
          </h4>
          <ul className="space-y-2">
            {[
              { to: "/about", label: "About Us" },
              { to: "/contact", label: "Contact Us" },
              { to: "/faq", label: "FAQ" },
              { to: "/contact", label: "Help Center" },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Separator className="my-8 bg-border" />

      {/* Bottom Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-muted-foreground text-center sm:text-left">
          &copy; {new Date().getFullYear()} NOVA Commerce. All rights reserved.
        </p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground transition-colors">
            Privacy Policy
          </Link>
          <Link to="/" className="hover:text-foreground transition-colors">
            Terms of Service
          </Link>
          <Link to="/" className="hover:text-foreground transition-colors">
            Cookie Policy
          </Link>
        </div>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          Made by Awiby
        </p>
      </div>
    </div>
  </footer>
);
