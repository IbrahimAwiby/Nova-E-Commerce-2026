import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { api, unwrap } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  FolderTree,
  Hash,
  ShoppingBag,
  Package,
} from "lucide-react";
import type { Category, Product, Pagination } from "@/types";
import { imgUrl } from "@/lib/image";
import { ProductCard } from "@/components/ProductCard";

const CategoryDetail = () => {
  const { slug } = useParams();

  // Fetch category by slug
  const { data: category, isLoading: catLoading } = useQuery({
    queryKey: ["category", slug],
    queryFn: async () =>
      unwrap<Category>(await api.get(`/categories/slug/${slug}`)),
    enabled: !!slug,
  });

  // Fetch products in this category
  const { data: products, isLoading: prodLoading } = useQuery({
    queryKey: ["products", category?._id],
    queryFn: async () => {
      const q = new URLSearchParams({
        category: category!._id,
        limit: "20",
      });
      return unwrap<{ products: Product[]; pagination: Pagination }>(
        await api.get(`/products?${q}`),
      );
    },
    enabled: !!category?._id,
  });

  const isLoading = catLoading || prodLoading;

  // Loading state
  if (isLoading) {
    return (
      <div className="container px-4 py-8 md:py-12 max-w-7xl">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-4 w-64 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Not found
  if (!category) {
    return (
      <div className="container px-4 py-20 text-center">
        <FolderTree className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">
          Category not found
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          The category you're looking for doesn't exist.
        </p>
        <Button asChild>
          <Link to="/categories">View all categories</Link>
        </Button>
      </div>
    );
  }

  const url = imgUrl(category.image as any, "large");
  const hasImg = url !== "/placeholder.svg";
  const productList = products?.products || [];
  const totalProducts = products?.pagination?.total || 0;

  return (
    <div className="container px-4 py-8 md:py-12 max-w-7xl">
      {/* Back button */}
      <Button variant="outline" size="sm" asChild className="mb-6">
        <Link to="/categories">
          <ArrowLeft className="h-4 w-4 mr-2" />
          All categories
        </Link>
      </Button>

      {/* Category Header */}
      <div className="relative rounded-2xl overflow-hidden mb-8">
        {hasImg ? (
          <div className="relative h-48 md:h-64">
            <img
              src={url}
              alt={category.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
          </div>
        ) : (
          <div className="h-48 md:h-64 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
            <FolderTree className="h-20 w-20 text-primary/30" />
          </div>
        )}

        <div
          className={`${hasImg ? "absolute bottom-0 left-0 right-0" : ""} p-6 md:p-8`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1
                className={`text-3xl md:text-4xl font-bold mb-2 ${hasImg ? "text-white" : "text-foreground"}`}
              >
                {category.name}
              </h1>
              {category.description && (
                <p
                  className={`text-sm md:text-base max-w-2xl ${hasImg ? "text-white/70" : "text-muted-foreground"}`}
                >
                  {category.description}
                </p>
              )}
              <div className="flex items-center gap-2 mt-3">
                <Badge
                  className={
                    hasImg
                      ? "bg-white/20 text-white border-0 backdrop-blur-sm"
                      : ""
                  }
                >
                  <Hash className="h-3 w-3 mr-1" />
                  {category.slug}
                </Badge>
                {category.parent && (
                  <Badge
                    className={
                      hasImg
                        ? "bg-white/20 text-white border-0 backdrop-blur-sm"
                        : ""
                    }
                  >
                    <FolderTree className="h-3 w-3 mr-1" />
                    {(category.parent as any).name}
                  </Badge>
                )}
              </div>
            </div>
            <Badge
              className={`text-lg px-3 py-1.5 ${hasImg ? "bg-white/20 text-white border-0 backdrop-blur-sm" : ""}`}
            >
              {totalProducts} product{totalProducts !== 1 ? "s" : ""}
            </Badge>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {productList.length > 0 ? (
        <>
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-muted-foreground" />
            Products in {category.name}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
            {productList.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-16">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">
            No products yet
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Products in this category will appear here once they are added.
          </p>
          <Button asChild>
            <Link to="/products">Browse all products</Link>
          </Button>
        </div>
      )}
    </div>
  );
};

export default CategoryDetail;
