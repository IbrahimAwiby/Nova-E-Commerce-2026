import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Home,
  Search,
  ArrowLeft,
  Compass,
  FileQuestion,
  Ghost,
} from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="text-center relative z-10 px-4 max-w-lg mx-auto">
        {/* Error Code */}
        <div className="relative inline-block mb-8">
          <h1 className="text-9xl md:text-[12rem] font-black text-primary/10 select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <Ghost className="h-16 w-16 md:h-20 md:w-20 text-muted-foreground animate-bounce" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
          Page not found
        </h2>

        {/* Description */}
        <p className="text-muted-foreground mb-2 text-sm md:text-base">
          Sorry, we couldn't find the page you're looking for.
        </p>

        {/* Path display */}
        <div className="inline-flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-md mb-8">
          <FileQuestion className="h-4 w-4 text-muted-foreground" />
          <code className="text-xs md:text-sm text-muted-foreground font-mono">
            {location.pathname}
          </code>
        </div>

        {/* Suggestions */}
        <div className="grid gap-3 mb-8 text-left max-w-sm mx-auto">
          <p className="text-sm font-medium text-foreground">Maybe try:</p>

          <Link
            to="/"
            className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent hover:border-primary/30 transition-all group"
          >
            <Home className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">Home page</p>
              <p className="text-xs text-muted-foreground">
                Go to the homepage
              </p>
            </div>
          </Link>

          <Link
            to="/products"
            className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent hover:border-primary/30 transition-all group"
          >
            <Search className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">
                Browse products
              </p>
              <p className="text-xs text-muted-foreground">
                Explore our catalog
              </p>
            </div>
          </Link>

          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent hover:border-primary/30 transition-all group w-full text-left"
          >
            <ArrowLeft className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">Go back</p>
              <p className="text-xs text-muted-foreground">
                Return to previous page
              </p>
            </div>
          </button>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild className="gap-2">
            <Link to="/">
              <Home className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>
          <Button variant="outline" asChild className="gap-2 mb-5">
            <Link to="/products">
              <Compass className="h-4 w-4" />
              Explore Products
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
