import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { api, unwrap } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Heart,
  Loader2,
  Minus,
  Plus,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Check,
  Package,
  MessageSquare,
  ArrowLeft,
  ZoomIn,
  Pencil,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { useState } from "react";
import type { Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { useAddToCart } from "@/hooks/useCart";
import {
  useAddToWishlist,
  useWishlist,
  useRemoveFromWishlist,
} from "@/hooks/useWishlist";
import { useAuth } from "@/context/AuthContext";
import { imgUrl } from "@/lib/image";
import { toast } from "sonner";

const ProductDetail = () => {
  const { id } = useParams();
  const qc = useQueryClient();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const { user } = useAuth();
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const { data: wishlist } = useWishlist();

  // Review state
  const [review, setReview] = useState({ rating: 5, title: "", comment: "" });
  const [editingReview, setEditingReview] = useState<any | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({
    rating: 5,
    title: "",
    comment: "",
  });

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => unwrap<Product>(await api.get(`/products/${id}`)),
    enabled: !!id,
  });

  const { data: reviews } = useQuery({
    queryKey: ["reviews", id],
    queryFn: async () => unwrap<any>(await api.get(`/reviews/product/${id}`)),
    enabled: !!id,
  });

  const categoryId =
    product && typeof product.category === "object"
      ? product.category._id
      : (product?.category as string | undefined);

  const { data: related } = useQuery({
    queryKey: ["related", categoryId, product?._id],
    enabled: !!categoryId && !!product?._id,
    queryFn: async () =>
      unwrap<{ products: Product[] }>(
        await api.get(`/products?category=${categoryId}&limit=8`),
      ),
  });

  // Check if product is in wishlist
  const wishlistProducts = wishlist?.products || [];
  const isInWishlist = wishlistProducts.some((p: any) => {
    const pid = typeof p === "object" ? p._id : p;
    return pid === id;
  });

  const handleWishlist = () => {
    if (!user) {
      toast.error("Please sign in to add to wishlist");
      return;
    }
    if (isInWishlist) {
      removeFromWishlist.mutate(product!._id);
    } else {
      addToWishlist.mutate(product!._id);
    }
  };

  // Create review
  const submitReview = useMutation({
    mutationFn: async () =>
      unwrap(await api.post("/reviews", { product: id, ...review })),
    onSuccess: () => {
      toast.success("Review posted!");
      setReview({ rating: 5, title: "", comment: "" });
      qc.invalidateQueries({ queryKey: ["reviews", id] });
      qc.invalidateQueries({ queryKey: ["product", id] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Failed to post review"),
  });

  // Update review
  const updateReview = useMutation({
    mutationFn: async () =>
      unwrap(await api.put(`/reviews/${editingReview._id}`, editForm)),
    onSuccess: () => {
      toast.success("Review updated!");
      setEditingReview(null);
      qc.invalidateQueries({ queryKey: ["reviews", id] });
      qc.invalidateQueries({ queryKey: ["product", id] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Failed to update review"),
  });

  // Delete review
  const deleteReview = useMutation({
    mutationFn: async (reviewId: string) => {
      console.log("Deleting review:", reviewId);
      return unwrap(await api.delete(`/reviews/${reviewId}`));
    },
    onSuccess: (data) => {
      console.log("Delete success:", data);
      toast.success("Review deleted!");
      setDeleteConfirm(null);
      qc.invalidateQueries({ queryKey: ["reviews", id] });
      qc.invalidateQueries({ queryKey: ["product", id] });
    },
    onError: (e: any) => {
      console.error("Delete error:", e);
      toast.error(
        e?.response?.data?.message || e?.message || "Failed to delete review",
      );
    },
  });

  const markHelpful = useMutation({
    mutationFn: async (rid: string) =>
      unwrap(await api.post(`/reviews/${rid}/helpful`)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews", id] }),
  });

  const handleAddToCart = () => {
    addToCart.mutate(
      { productId: product!._id, quantity: qty },
      {
        onSuccess: () => {
          setAddedToCart(true);
          setTimeout(() => setAddedToCart(false), 2000);
        },
      },
    );
  };

  const startEdit = (r: any) => {
    setEditingReview(r);
    setEditForm({
      rating: r.rating,
      title: r.title || "",
      comment: r.comment,
    });
  };

  // Check if current user owns a review
  const isOwnReview = (r: any) => {
    if (!user) return false;
    return r.user?._id === user._id || r.user === user._id;
  };

  if (isLoading) {
    return (
      <div className="container px-4 py-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container px-4 py-20 text-center">
        <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">
          Product not found
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          The product you're looking for doesn't exist or has been removed.
        </p>
        <Button asChild>
          <Link to="/products">Browse products</Link>
        </Button>
      </div>
    );
  }

  const finalPrice = product.discountPrice || product.price;
  const hasDiscount =
    product.discountPrice && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - product.discountPrice!) / product.price) * 100,
      )
    : 0;
  const mainImg = imgUrl(product.images?.[activeImg], "large");
  const images = product.images || [];
  const reviewCount =
    reviews?.pagination?.total ?? reviews?.reviews?.length ?? 0;
  const avgRating = product.ratings || 0;

  return (
    <div className="container px-4 py-6 md:py-10 max-w-7xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link
          to="/products"
          className="hover:text-foreground transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to products
        </Link>
        {typeof product.category === "object" && product.category && (
          <>
            <span>/</span>
            <Link
              to={`/categories/${product.category.slug}`}
              className="hover:text-foreground transition-colors"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-foreground truncate">{product.name}</span>
      </div>

      {/* ... IMAGE GALLERY + PRODUCT INFO (unchanged) ... */}
      <div className="grid lg:grid-cols-2 gap-6 md:gap-10">
        {/* Image Gallery - keep existing code */}
        <div className="space-y-3 md:space-y-4">
          <div
            className="relative aspect-square rounded-2xl overflow-hidden bg-muted border border-border group cursor-zoom-in"
            onClick={() => setIsZoomed(!isZoomed)}
          >
            <img
              src={mainImg}
              alt={product.name}
              className={`h-full w-full object-cover transition-transform duration-300 ${isZoomed ? "scale-150" : "group-hover:scale-105"}`}
            />
            <div className="absolute top-3 right-3 h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn className="h-4 w-4" />
            </div>
            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImg((prev) =>
                      prev === 0 ? images.length - 1 : prev - 1,
                    );
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-background"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImg((prev) =>
                      prev === images.length - 1 ? 0 : prev + 1,
                    );
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-background"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
            {hasDiscount && (
              <Badge className="absolute top-3 left-3 bg-destructive text-destructive-foreground border-0 text-sm px-2.5 py-1 font-semibold">
                -{discountPercent}%
              </Badge>
            )}
            {product.stockQuantity === 0 && (
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                <Badge variant="destructive" className="text-lg px-4 py-2">
                  Sold out
                </Badge>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2 md:gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setActiveImg(i);
                    setIsZoomed(false);
                  }}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${i === activeImg ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-primary/50 opacity-70 hover:opacity-100"}`}
                >
                  <img
                    src={imgUrl(img, "small")}
                    alt={`${product.name} - ${i + 1}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info - keep existing code */}
        <div className="space-y-5">
          <div>
            {typeof product.category === "object" && product.category && (
              <Link
                to={`/categories/${product.category.slug}`}
                className="inline-block"
              >
                <Badge
                  variant="secondary"
                  className="mb-3 hover:bg-secondary/80 transition-colors"
                >
                  {product.category.name}
                </Badge>
              </Link>
            )}
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-2 leading-tight">
              {product.name}
            </h1>
            {product.brand && (
              <p className="text-muted-foreground text-sm">
                by{" "}
                <span className="font-medium text-foreground">
                  {product.brand}
                </span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${i <= Math.round(avgRating) ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground/30"}`}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {avgRating > 0
                ? `${avgRating.toFixed(1)} (${reviewCount} reviews)`
                : "No reviews yet"}
            </span>
          </div>
          <div className="flex items-baseline gap-3 bg-muted/50 rounded-xl p-4">
            <span className="text-3xl md:text-4xl font-bold text-foreground">
              ${finalPrice.toFixed(2)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  ${product.price.toFixed(2)}
                </span>
                <Badge className="bg-green-500 text-white border-0">
                  Save ${(product.price - product.discountPrice!).toFixed(2)}
                </Badge>
              </>
            )}
          </div>
          <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
            {product.description}
          </p>
          <Separator className="bg-border" />
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {product.stockQuantity === 0 ? (
                <Badge variant="destructive" className="gap-1.5">
                  <Package className="h-3.5 w-3.5" />
                  Out of stock
                </Badge>
              ) : product.stockQuantity <= 5 ? (
                <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/30 gap-1.5">
                  <Package className="h-3.5 w-3.5" />
                  Only {product.stockQuantity} left
                </Badge>
              ) : (
                <span className="text-sm text-green-500 flex items-center gap-1.5">
                  <Check className="h-4 w-4" />
                  In stock
                </span>
              )}
            </div>
            {product.stockQuantity > 0 && (
              <div className="flex items-center gap-3">
                <Label className="text-foreground text-sm">Quantity:</Label>
                <div className="flex items-center border border-border rounded-lg">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-r-none"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    disabled={qty <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center font-semibold text-foreground tabular-nums">
                    {qty}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-l-none"
                    onClick={() =>
                      setQty(Math.min(product.stockQuantity, qty + 1))
                    }
                    disabled={qty >= product.stockQuantity}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <Button
              size="lg"
              className="flex-1 gap-2 h-12 text-base font-semibold"
              disabled={
                product.stockQuantity === 0 ||
                addToCart.isPending ||
                addedToCart
              }
              onClick={handleAddToCart}
            >
              {addedToCart ? (
                <>
                  <Check className="h-5 w-5" />
                  Added to cart
                </>
              ) : addToCart.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <ShoppingCart className="h-5 w-5" />
                  Add to cart
                </>
              )}
            </Button>
            {user && (
              <Button
                size="lg"
                variant="outline"
                className="h-12 w-12 shrink-0"
                onClick={handleWishlist}
              >
                <Heart
                  className={`h-5 w-5 transition-colors ${isInWishlist ? "fill-red-500 text-red-500" : ""}`}
                />
              </Button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-muted/30 text-center">
              <Truck className="h-5 w-5 text-primary" />
              <span className="text-xs text-muted-foreground">
                Free shipping
              </span>
              <span className="text-[10px] text-muted-foreground">
                Over $50
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-muted/30 text-center">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <span className="text-xs text-muted-foreground">Secure</span>
              <span className="text-[10px] text-muted-foreground">Payment</span>
            </div>
            <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-muted/30 text-center">
              <RotateCcw className="h-5 w-5 text-primary" />
              <span className="text-xs text-muted-foreground">Easy</span>
              <span className="text-[10px] text-muted-foreground">Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========== REVIEWS SECTION (UPDATED) ========== */}
      <section className="mt-12 md:mt-16 max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <MessageSquare className="h-6 w-6" />
              Reviews
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              {reviewCount} review{reviewCount !== 1 ? "s" : ""} for this
              product
            </p>
          </div>
          {avgRating > 0 && (
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-4 py-2">
              <Star className="h-5 w-5 fill-yellow-500 text-yellow-500" />
              <span className="text-2xl font-bold text-foreground">
                {avgRating.toFixed(1)}
              </span>
              <span className="text-sm text-muted-foreground">/ 5</span>
            </div>
          )}
        </div>

        {/* Write Review / Edit Review */}
        {user && !editingReview && (
          <Card className="p-5 border-border mb-6">
            <h3 className="font-semibold text-foreground mb-4">
              Write a review
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitReview.mutate();
              }}
              className="space-y-4"
            >
              <div>
                <Label className="mb-2 block">Your rating</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setReview({ ...review, rating: i })}
                      className="hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`h-6 w-6 ${i <= review.rating ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground/30"}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  required
                  value={review.title}
                  onChange={(e) =>
                    setReview({ ...review, title: e.target.value })
                  }
                  placeholder="Summary of your review"
                  className="bg-background border-input"
                />
              </div>
              <div className="space-y-2">
                <Label>Comment</Label>
                <Textarea
                  required
                  rows={4}
                  value={review.comment}
                  onChange={(e) =>
                    setReview({ ...review, comment: e.target.value })
                  }
                  placeholder="Tell us about your experience"
                  className="bg-background border-input resize-none"
                />
              </div>
              <Button
                type="submit"
                disabled={submitReview.isPending}
                className="gap-2"
              >
                {submitReview.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : null}
                {submitReview.isPending ? "Posting..." : "Post review"}
              </Button>
            </form>
          </Card>
        )}

        {/* Edit Review Form */}
        {editingReview && (
          <Card className="p-5 border-border mb-6 border-primary/30 bg-primary/5">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Pencil className="h-4 w-4" />
              Edit your review
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateReview.mutate();
              }}
              className="space-y-4"
            >
              <div>
                <Label className="mb-2 block">Your rating</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setEditForm({ ...editForm, rating: i })}
                      className="hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`h-6 w-6 ${i <= editForm.rating ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground/30"}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  required
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                  placeholder="Summary of your review"
                  className="bg-background border-input"
                />
              </div>
              <div className="space-y-2">
                <Label>Comment</Label>
                <Textarea
                  required
                  rows={4}
                  value={editForm.comment}
                  onChange={(e) =>
                    setEditForm({ ...editForm, comment: e.target.value })
                  }
                  placeholder="Tell us about your experience"
                  className="bg-background border-input resize-none"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={updateReview.isPending}
                  className="gap-2"
                >
                  {updateReview.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  {updateReview.isPending ? "Saving..." : "Save changes"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingReview(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Reviews List */}
        {reviews?.reviews?.length ? (
          <div className="space-y-3">
            {reviews.reviews.map((r: any) => (
              <Card
                key={r._id}
                className={`p-4 md:p-5 border-border ${isOwnReview(r) ? "border-primary/20 bg-primary/5" : ""}`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="font-semibold text-foreground text-sm flex items-center gap-2">
                      {r.user?.firstName} {r.user?.lastName}
                      {isOwnReview(r) && (
                        <Badge variant="secondary" className="text-[10px]">
                          Your review
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${i <= r.rating ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground/30"}`}
                        />
                      ))}
                      {r.isVerifiedPurchase && (
                        <Badge variant="secondary" className="text-[10px] ml-2">
                          Verified
                        </Badge>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(r.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {r.title && (
                  <h4 className="font-medium text-foreground mb-1">
                    {r.title}
                  </h4>
                )}
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {r.comment}
                </p>

                {/* Actions Row */}
                <div className="flex items-center gap-2 mt-3">
                  {user && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-muted-foreground hover:text-foreground"
                      onClick={() => markHelpful.mutate(r._id)}
                    >
                      👍 Helpful ({r.helpful || 0})
                    </Button>
                  )}

                  {/* Edit/Delete for own reviews */}
                  {isOwnReview(r) && (
                    <div className="flex gap-1 ml-auto">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-muted-foreground hover:text-blue-500"
                        onClick={() => startEdit(r)}
                      >
                        <Pencil className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteConfirm(r)}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-muted/20 rounded-xl">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground">
              No reviews yet. Be the first to review!
            </p>
          </div>
        )}
      </section>

      {/* Related Products */}
      {related?.products &&
        related.products.filter((p) => p._id !== product._id).length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              You may also like
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              Similar products you might be interested in
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
              {related.products
                .filter((p) => p._id !== product._id)
                .slice(0, 4)
                .map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
            </div>
          </section>
        )}

      {/* ========== DELETE REVIEW CONFIRMATION ========== */}
      <AlertDialog
        open={!!deleteConfirm}
        onOpenChange={(o) => !o && setDeleteConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Review
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete your review? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteConfirm?._id) {
                  deleteReview.mutate(deleteConfirm._id);
                }
              }}
              disabled={deleteReview.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteReview.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              {deleteReview.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProductDetail;
