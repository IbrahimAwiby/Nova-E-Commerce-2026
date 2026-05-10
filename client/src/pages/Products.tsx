import { useQuery } from "@tanstack/react-query";
import { useSearchParams, Link } from "react-router-dom";
import { api, unwrap } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
  Package,
  Grid3X3,
  List,
  ArrowUpDown,
} from "lucide-react";
import { useState } from "react";
import type { Category, Pagination, Product } from "@/types";

const Products = () => {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || 1);
  const sort = params.get("sort") || "newest";
  const category = params.get("category") || "";
  const search = params.get("search") || "";
  const [searchInput, setSearchInput] = useState(search);
  const [showFilters, setShowFilters] = useState(false);

  const setParam = (key: string, val: string) => {
    const next = new URLSearchParams(params);
    if (val) next.set(key, val);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setParam("search", searchInput);
  };

  const clearFilters = () => {
    setParams(new URLSearchParams());
    setSearchInput("");
  };

  const hasFilters = category || search || sort !== "newest";

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => unwrap<Category[]>(await api.get("/categories")),
  });

  const { data, isLoading } = useQuery({
    queryKey: ["products", { page, sort, category, search }],
    queryFn: async () => {
      const q = new URLSearchParams({ page: String(page), limit: "12", sort });
      if (category) {
        const match = categories?.find(
          (c) => c.slug === category || c._id === category,
        );
        q.set("category", match?._id || category);
      }
      if (search) q.set("search", search);
      return unwrap<{ products: Product[]; pagination: Pagination }>(
        await api.get(`/products?${q}`),
      );
    },
    enabled: !category || !!categories,
  });

  const totalProducts = data?.pagination.total ?? 0;
  const totalPages = data?.pagination.pages ?? 0;
  const currentCategory = categories?.find(
    (c) => c.slug === category || c._id === category,
  );

  return (
    <div className="container px-4 py-6 md:py-10 max-w-7xl">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
          {search
            ? `Results for "${search}"`
            : currentCategory?.name || "All products"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {isLoading
            ? "Loading..."
            : `${totalProducts} product${totalProducts !== 1 ? "s" : ""} found`}
        </p>
      </div>

      {/* Search & Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-9 pr-10 bg-background border-input"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setParam("search", "");
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        {/* Filter Buttons */}
        <div className="flex gap-2">
          {/* Mobile filter toggle */}
          <Button
            variant="outline"
            size="icon"
            className="sm:hidden shrink-0"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>

          {/* Category Filter */}
          <Select
            value={category || "all"}
            onValueChange={(v) => setParam("category", v === "all" ? "" : v)}
          >
            <SelectTrigger className="w-[140px] md:w-[180px] bg-background border-input hidden sm:flex">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories?.map((c) => (
                <SelectItem key={c._id} value={c.slug}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort Filter */}
          <Select value={sort} onValueChange={(v) => setParam("sort", v)}>
            <SelectTrigger className="w-[140px] md:w-[160px] bg-background border-input">
              <ArrowUpDown className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price_asc">Price: Low-High</SelectItem>
              <SelectItem value="price_desc">Price: High-Low</SelectItem>
              <SelectItem value="rating">Top rated</SelectItem>
              <SelectItem value="name">Name A-Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Mobile Filters (Expandable) */}
      {showFilters && (
        <div className="sm:hidden mb-4 p-4 rounded-lg border border-border bg-card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Filters</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <Select
            value={category || "all"}
            onValueChange={(v) => setParam("category", v === "all" ? "" : v)}
          >
            <SelectTrigger className="w-full bg-background border-input">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories?.map((c) => (
                <SelectItem key={c._id} value={c.slug}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Active Filters */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-xs text-muted-foreground">Active filters:</span>
          {category && (
            <Badge variant="secondary" className="gap-1">
              {currentCategory?.name || category}
              <button onClick={() => setParam("category", "")}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {search && (
            <Badge variant="secondary" className="gap-1">
              Search: {search}
              <button
                onClick={() => {
                  setParam("search", "");
                  setSearchInput("");
                }}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {sort !== "newest" && (
            <Badge variant="secondary" className="gap-1">
              Sort: {sort.replace("_", " ")}
              <button onClick={() => setParam("sort", "newest")}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7"
            onClick={clearFilters}
          >
            Clear all
          </Button>
        </div>
      )}

      <Separator className="bg-border mb-6" />

      {/* Loading */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : data?.products?.length ? (
        <>
          {/* Products Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {data.products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <Button
                variant="outline"
                size="icon"
                disabled={page <= 1}
                onClick={() => setParam("page", String(page - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {/* Page Numbers */}
              <div className="hidden sm:flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (num) =>
                      num === 1 ||
                      num === totalPages ||
                      Math.abs(num - page) <= 1,
                  )
                  .map((num, idx, arr) => (
                    <div key={num} className="flex items-center gap-1">
                      {idx > 0 && arr[idx - 1] !== num - 1 && (
                        <span className="text-muted-foreground">...</span>
                      )}
                      <Button
                        variant={page === num ? "default" : "outline"}
                        size="sm"
                        className="w-9"
                        onClick={() => setParam("page", String(num))}
                      >
                        {num}
                      </Button>
                    </div>
                  ))}
              </div>

              <span className="sm:hidden text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="icon"
                disabled={page >= totalPages}
                onClick={() => setParam("page", String(page + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      ) : (
        /* Empty State */
        <div className="text-center py-16 md:py-20">
          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
            <Package className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
            No products found
          </h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
            {hasFilters
              ? "Try adjusting your filters or search terms."
              : "Products will appear here once they are added."}
          </p>
          {hasFilters && (
            <Button onClick={clearFilters} className="gap-2">
              <X className="h-4 w-4" />
              Clear all filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default Products;
