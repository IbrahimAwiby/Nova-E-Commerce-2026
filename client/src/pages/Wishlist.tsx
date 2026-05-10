import { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Heart,
  ShoppingCart,
  Trash2,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Star,
  Check,
} from "lucide-react";
import { useWishlist, useRemoveFromWishlist } from "@/hooks/useWishlist";
import { useAddToCart } from "@/hooks/useCart";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const Wishlist = () => {
  const { user } = useAuth();
  const { data, isLoading } = useWishlist();
  const remove = useRemoveFromWishlist();
  const addToCart = useAddToCart();
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});

  // Not logged in
  if (!user) {
    return (
      <div className="container px-4 py-16 md:py-20 text-center">
        <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
          <Heart className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
          Sign in to view your wishlist
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          Save items you love and come back to them anytime.
        </p>
        <Button asChild size="lg">
          <Link to="/login">Sign in</Link>
        </Button>
      </div>
    );
  }

  // Loading
  if (isLoading) {
    return (
      <div className="container px-4 py-8 md:py-12 max-w-6xl">
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-4 w-32 mb-8" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="p-4">
              <div className="flex gap-4">
                <Skeleton className="h-24 w-24 rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-8 w-24 mt-2" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const products = data?.products || [];

  const handleAddToCart = (productId: string, productName: string) => {
    addToCart.mutate(
      { productId },
      {
        onSuccess: () => {
          setAddedItems({ ...addedItems, [productId]: true });
          toast.success(`${productName} added to cart`);
          setTimeout(() => {
            setAddedItems((prev) => ({ ...prev, [productId]: false }));
          }, 2000);
        },
      },
    );
  };

  const handleRemove = (productId: string, productName: string) => {
    remove.mutate(productId, {
      onSuccess: () => toast.success(`${productName} removed from wishlist`),
    });
  };

  return (
    <div className="container px-4 py-6 md:py-10 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center">
              <Heart className="h-4 w-4 text-red-500" />
            </div>
            <Badge variant="secondary" className="text-xs">
              {products.length} item{products.length !== 1 ? "s" : ""}
            </Badge>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
            My wishlist
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Items you've saved for later
          </p>
        </div>
        <Button variant="outline" size="sm" asChild className="hidden sm:flex">
          <Link to="/products">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Continue shopping
          </Link>
        </Button>
      </div>

      {/* Empty State */}
      {!products.length ? (
        <div className="text-center py-16 md:py-20">
          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
            <Heart className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
            Your wishlist is empty
          </h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
            Tap the heart icon on any product to save it here.
          </p>
          <Button asChild size="lg" className="gap-2">
            <Link to="/products">
              Browse products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <>
          {/* Products Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {products.map((p: any) => {
              const isAdded = addedItems[p._id];
              const price = p.discountPrice || p.price;
              const hasDiscount = !!p.discountPrice;

              return (
                <Card
                  key={p._id}
                  className="p-3 md:p-4 border-border hover:shadow-md transition-all group"
                >
                  <div className="flex gap-3 md:gap-4">
                    {/* Product Image */}
                    <Link
                      to={`/products/${p._id}`}
                      className="h-24 w-24 md:h-28 md:w-28 rounded-lg overflow-hidden bg-muted border border-border shrink-0 relative"
                    >
                      <img
                        src={p.images?.[0]?.url || "/placeholder.svg"}
                        alt={p.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/placeholder.svg";
                        }}
                      />
                      {hasDiscount && (
                        <Badge className="absolute top-1 left-1 bg-destructive text-destructive-foreground border-0 text-[10px] px-1.5">
                          Sale
                        </Badge>
                      )}
                    </Link>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <Link
                          to={`/products/${p._id}`}
                          className="font-medium md:font-semibold text-sm md:text-base text-foreground line-clamp-2 hover:text-primary transition-colors"
                        >
                          {p.name}
                        </Link>

                        {/* Rating */}
                        {p.ratings > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                            <span className="text-xs text-muted-foreground">
                              {p.ratings.toFixed(1)}
                            </span>
                          </div>
                        )}

                        {/* Price */}
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            ${price.toFixed(2)}
                          </span>
                          {hasDiscount && (
                            <span className="text-xs text-muted-foreground line-through">
                              ${p.price.toFixed(2)}
                            </span>
                          )}
                        </div>

                        {/* Stock */}
                        {p.stockQuantity !== undefined && (
                          <div className="mt-0.5">
                            {p.stockQuantity === 0 ? (
                              <span className="text-xs text-destructive">
                                Out of stock
                              </span>
                            ) : p.stockQuantity <= 5 ? (
                              <span className="text-xs text-yellow-500">
                                Only {p.stockQuantity} left
                              </span>
                            ) : null}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1.5 mt-2">
                        <Button
                          size="sm"
                          className="h-8 text-xs gap-1 flex-1"
                          onClick={() => handleAddToCart(p._id, p.name)}
                          disabled={
                            p.stockQuantity === 0 ||
                            addToCart.isPending ||
                            isAdded
                          }
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3 w-3" />
                              Added
                            </>
                          ) : addToCart.isPending ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <>
                              <ShoppingCart className="h-3 w-3" />
                              Add to cart
                            </>
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                          onClick={() => handleRemove(p._id, p.name)}
                          disabled={remove.isPending}
                        >
                          {remove.isPending ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Mobile continue shopping */}
          <Button
            variant="outline"
            size="sm"
            asChild
            className="sm:hidden w-full mt-4"
          >
            <Link to="/products">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Continue shopping
            </Link>
          </Button>
        </>
      )}
    </div>
  );
};

export default Wishlist;
