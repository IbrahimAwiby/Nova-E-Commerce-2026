import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api, unwrap } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category } from "@/types";
import { imgUrl } from "@/lib/image";
import { FolderTree, Loader2, ArrowRight, Grid3X3, Tag } from "lucide-react";

const Categories = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => unwrap<Category[]>(await api.get("/categories")),
  });

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="container px-4 py-8 md:py-12 max-w-7xl">
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-4 w-64 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (!data?.length) {
    return (
      <div className="container px-4 py-16 md:py-20 text-center">
        <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
          <FolderTree className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
          No categories yet
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          Categories will appear here once they are added.
        </p>
      </div>
    );
  }

  return (
    <div className="container px-4 py-8 md:py-12 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Grid3X3 className="h-4 w-4 text-primary" />
          </div>
          <Badge variant="secondary" className="text-xs">
            {data.length} collection{data.length !== 1 ? "s" : ""}
          </Badge>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
          All categories
        </h1>
        <p className="text-muted-foreground text-sm md:text-base">
          Explore our curated collections and find exactly what you need.
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
        {data.map((c) => {
          const url = imgUrl(c.image as any);
          const hasImg = url !== "/placeholder.svg";

          return (
            <Link
              key={c._id}
              to={`/categories/${c.slug}`}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-muted border border-border hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {/* Image */}
              {hasImg ? (
                <img
                  src={url}
                  alt={c.name}
                  className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <FolderTree className="h-16 w-16 text-primary/30 group-hover:scale-110 transition-transform duration-300" />
                </div>
              )}

              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-base md:text-lg text-white line-clamp-1">
                      {c.name}
                    </h3>
                    {c.description && (
                      <p className="text-xs text-white/70 line-clamp-1 mt-0.5">
                        {c.description}
                      </p>
                    )}
                  </div>
                  <div className="h-7 w-7 rounded-full bg-white/20 flex items-center justify-center shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                    <ArrowRight className="h-3.5 w-3.5 text-white" />
                  </div>
                </div>
              </div>

              {/* Slug badge */}
              <div className="absolute top-3 left-3">
                <Badge className="bg-black/40 text-white border-0 backdrop-blur-sm text-xs">
                  <Tag className="h-3 w-3 mr-1" />
                  {c.slug}
                </Badge>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Categories;
