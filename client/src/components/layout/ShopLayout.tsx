import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { useAuth } from "@/context/AuthContext";
import { ShieldAlert } from "lucide-react";
import { BackToTop } from "../BackToTop";

export const ShopLayout = () => {
  const { user } = useAuth();
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {user?.isBlocked && (
        <div className="bg-destructive/10 border-b border-destructive/30 text-destructive">
          <div className="container py-2.5 flex items-center gap-2 text-sm">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>
              Your account has been blocked. Browsing only — checkout, cart and
              reviews are disabled. Please contact support.
            </span>
          </div>
        </div>
      )}
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
};
