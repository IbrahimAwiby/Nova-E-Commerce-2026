import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingCart, Star, Check, Loader2 } from "lucide-react";
import type { Product } from "@/types";
import { useAddToCart } from "@/hooks/useCart";
import {
  useAddToWishlist,
  useRemoveFromWishlist,
  useWishlist,
} from "@/hooks/useWishlist";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { imgUrl } from "@/lib/image";
import { toast } from "sonner";

export const ProductCard = ({ product }: { product: Product }) => {
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const { user } = useAuth();
  const { data: wishlist } = useWishlist();
  const [addedToCart, setAddedToCart] = useState(false);

  const img = imgUrl(product.images?.[0]);
  const hasDiscount =
    product.discountPrice && product.discountPrice < product.price;
  const finalPrice = product.discountPrice || product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - finalPrice) / product.price) * 100)
    : 0;

  // Check if product is in wishlist
  const wishlistProducts = wishlist?.products || [];
  const isInWishlist =
    user &&
    wishlistProducts.some((p: any) => {
      const id = typeof p === "object" ? p._id : p;
      return id === product._id;
    });

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Please sign in to add to wishlist");
      return;
    }
    if (isInWishlist) {
      removeFromWishlist.mutate(product._id);
    } else {
      addToWishlist.mutate(product._id);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart.mutate(
      { productId: product._id },
      {
        onSuccess: () => {
          setAddedToCart(true);
          setTimeout(() => setAddedToCart(false), 1500);
        },
      },
    );
  };

  return (
    <Card className="group overflow-hidden border-border/50 bg-card hover:shadow-elegant transition-all duration-300 hover:-translate-y-1">
      {/* Image Section */}
      <Link
        to={`/products/${product._id}`}
        className="block relative aspect-square overflow-hidden bg-muted"
      >
        <img
          src={img}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />

        {/* Discount Badge */}
        {hasDiscount && (
          <Badge className="absolute top-3 left-3 gradient-primary border-0 text-primary-foreground">
            -{discountPct}%
          </Badge>
        )}

        {/* Sold Out Badge */}
        {product.stockQuantity === 0 && (
          <Badge variant="destructive" className="absolute top-3 right-3">
            Sold out
          </Badge>
        )}

        {/* Wishlist Button - Always visible if in wishlist, otherwise on hover */}
        <Button
          size="icon"
          variant="secondary"
          className={cn(
            "absolute bottom-3 right-3 rounded-full shadow-lg transition-all duration-200",
            isInWishlist
              ? "opacity-100 bg-red-50 hover:bg-red-100 dark:bg-red-950 dark:hover:bg-red-900"
              : "opacity-0 group-hover:opacity-100",
          )}
          onClick={handleWishlist}
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-all",
              isInWishlist
                ? "fill-red-500 text-red-500 scale-110"
                : "text-muted-foreground hover:text-red-500",
            )}
          />
        </Button>
      </Link>

      {/* Content Section */}
      <CardContent className="p-3 sm:p-4 space-y-2">
        {/* Category & Rating */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          {typeof product.category === "object" && product.category && (
            <span className="line-clamp-1">{product.category.name}</span>
          )}
          {product.ratings ? (
            <span className="ml-auto flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
              {product.ratings.toFixed(1)}
            </span>
          ) : null}
        </div>

        {/* Product Name */}
        <Link to={`/products/${product._id}`}>
          <h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors text-sm sm:text-base">
            {product.name}
          </h3>
        </Link>

        {/* Price & Cart Button */}
        <div className="flex items-end justify-between gap-2 pt-1">
          <div>
            <div className="text-base sm:text-lg font-bold text-foreground">
              ${finalPrice.toFixed(2)}
            </div>
            {hasDiscount && (
              <div className="text-xs text-muted-foreground line-through">
                ${product.price.toFixed(2)}
              </div>
            )}
          </div>

          {/* Add to Cart Button */}
          <Button
            size="icon"
            className={cn(
              "rounded-full gradient-primary border-0 h-9 w-9 transition-all",
              addedToCart && "bg-green-500 hover:bg-green-500",
            )}
            disabled={
              product.stockQuantity === 0 || addToCart.isPending || addedToCart
            }
            onClick={handleAddToCart}
          >
            {addToCart.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : addedToCart ? (
              <Check className="h-4 w-4 text-white" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
