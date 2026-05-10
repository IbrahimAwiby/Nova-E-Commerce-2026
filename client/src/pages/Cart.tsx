import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useCart, useRemoveCartItem, useUpdateCartItem } from "@/hooks/useCart";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const Cart = () => {
  const { user } = useAuth();
  const { data: cart, isLoading } = useCart();
  const update = useUpdateCartItem();
  const remove = useRemoveCartItem();
  const [showSummary, setShowSummary] = useState(false);

  const getProductId = (item: any): string => {
    if (typeof item.product === "object" && item.product !== null) {
      return item.product._id || item.product.toString();
    }
    return item.product;
  };

  const getProductImage = (item: any): string => {
    if (
      typeof item.product === "object" &&
      item.product !== null &&
      item.product.images?.length > 0
    ) {
      return item.product.images[0]?.url || item.image || "/placeholder.svg";
    }
    return item.image || "/placeholder.svg";
  };

  const getProductStock = (item: any): number => {
    if (typeof item.product === "object" && item.product !== null) {
      return item.product.stockQuantity || item.stockQuantity || 0;
    }
    return item.stockQuantity || 0;
  };

  const handleRemove = (productId: string) => {
    remove.mutate(productId, {
      onSuccess: () => toast.success("Item removed"),
      onError: (error: any) =>
        toast.error(error?.response?.data?.message || "Error"),
    });
  };

  // Not logged in
  if (!user) {
    return (
      <div className="container px-4 py-16 md:py-20 text-center">
        <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
          Sign in to view your cart
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          Your cart is saved to your account.
        </p>
        <Button asChild>
          <Link to="/login">Sign in</Link>
        </Button>
      </div>
    );
  }

  // Loading
  if (isLoading) {
    return (
      <div className="container px-4 py-20 text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto text-muted-foreground" />
        <p className="mt-4 text-muted-foreground">Loading cart...</p>
      </div>
    );
  }

  // Empty cart
  if (!cart?.items?.length) {
    return (
      <div className="container px-4 py-16 md:py-20 text-center">
        <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
          Your cart is empty
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          Start shopping to fill it up!
        </p>
        <Button asChild>
          <Link to="/products">Browse products</Link>
        </Button>
      </div>
    );
  }

  const shippingCost = cart.totalAmount >= 50 ? 0 : 5;
  const totalAmount = cart.totalAmount + shippingCost;

  return (
    <div className="container px-4 py-6 md:py-10 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
            Shopping cart
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {cart.totalItems} item{cart.totalItems !== 1 ? "s" : ""}
          </p>
        </div>
        <Button variant="outline" size="sm" asChild className="hidden sm:flex">
          <Link to="/products">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Continue shopping
          </Link>
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {cart.items.map((item, index) => {
            const productId = getProductId(item);
            const productImage = getProductImage(item);
            const stock = getProductStock(item);
            const isLowStock = stock > 0 && stock <= 5;
            const itemTotal = item.price * item.quantity;

            return (
              <Card
                key={productId || index}
                className="p-3 md:p-4 border-border"
              >
                <div className="flex gap-3 md:gap-4">
                  {/* Product Image */}
                  <Link
                    to={`/products/${productId}`}
                    className="h-20 w-20 md:h-24 md:w-24 rounded-lg overflow-hidden bg-muted border border-border shrink-0"
                  >
                    <img
                      src={productImage}
                      alt={item.name}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/placeholder.svg";
                      }}
                    />
                  </Link>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <Link
                        to={`/products/${productId}`}
                        className="font-medium md:font-semibold text-sm md:text-base text-foreground line-clamp-2 hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <div className="text-xs md:text-sm text-muted-foreground mt-0.5">
                        ${item.price.toFixed(2)} each
                      </div>
                      {isLowStock && (
                        <Badge className="mt-1 text-[10px] bg-yellow-500/10 text-yellow-500 border-yellow-500/30">
                          Only {stock} left
                        </Badge>
                      )}
                    </div>

                    {/* Controls - Different layout for mobile */}
                    {/* Desktop layout */}
                    <div className="hidden sm:flex items-center justify-between mt-2 gap-2">
                      <div className="flex items-center border border-border rounded-lg">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-r-none"
                          onClick={() =>
                            update.mutate({
                              productId,
                              quantity: item.quantity - 1,
                            })
                          }
                          disabled={item.quantity <= 1 || update.isPending}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-9 text-center text-sm font-medium text-foreground">
                          {update.isPending ? (
                            <Loader2 className="h-3 w-3 animate-spin mx-auto" />
                          ) : (
                            item.quantity
                          )}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-l-none"
                          onClick={() =>
                            update.mutate({
                              productId,
                              quantity: item.quantity + 1,
                            })
                          }
                          disabled={item.quantity >= stock || update.isPending}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-foreground">
                          ${itemTotal.toFixed(2)}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleRemove(productId)}
                          disabled={remove.isPending}
                        >
                          {remove.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Mobile layout */}
                    <div className="flex sm:hidden items-end justify-between mt-2 gap-1">
                      <div className="flex items-center border border-border rounded-lg">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-r-none"
                          onClick={() =>
                            update.mutate({
                              productId,
                              quantity: item.quantity - 1,
                            })
                          }
                          disabled={item.quantity <= 1 || update.isPending}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-7 text-center text-xs font-medium text-foreground">
                          {item.quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-l-none"
                          onClick={() =>
                            update.mutate({
                              productId,
                              quantity: item.quantity + 1,
                            })
                          }
                          disabled={item.quantity >= stock || update.isPending}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-semibold text-foreground text-sm">
                          ${itemTotal.toFixed(2)}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => handleRemove(productId)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}

          {/* Mobile Continue Shopping */}
          <Button
            variant="outline"
            size="sm"
            asChild
            className="sm:hidden w-full mt-2"
          >
            <Link to="/products">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Continue shopping
            </Link>
          </Button>
        </div>

        {/* Order Summary - Desktop */}
        <div className="hidden lg:block lg:col-span-1">
          <Card className="p-6 border-border sticky top-24">
            <h2 className="font-semibold text-lg text-foreground mb-4">
              Order summary
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal ({cart.totalItems} items)</span>
                <span>${cart.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span
                  className={
                    shippingCost === 0 ? "text-green-500 font-medium" : ""
                  }
                >
                  {shippingCost === 0 ? "Free" : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              {shippingCost > 0 && (
                <div className="bg-muted/50 rounded-lg p-2 text-xs text-muted-foreground flex items-center gap-2">
                  <Truck className="h-3 w-3 shrink-0" />
                  Free shipping on orders over $50.00
                </div>
              )}
              <Separator className="bg-border" />
              <div className="flex justify-between font-semibold text-base text-foreground">
                <span>Total</span>
                <span>${totalAmount.toFixed(2)}</span>
              </div>
            </div>
            <Button asChild className="w-full mt-6 gap-2" size="lg">
              <Link to="/checkout">
                Proceed to checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border">
              <div className="text-center">
                <Truck className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                <span className="text-[10px] text-muted-foreground">
                  Fast delivery
                </span>
              </div>
              <div className="text-center">
                <ShieldCheck className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                <span className="text-[10px] text-muted-foreground">
                  Secure
                </span>
              </div>
              <div className="text-center">
                <RotateCcw className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                <span className="text-[10px] text-muted-foreground">
                  Returns
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Mobile Order Summary - Fixed Bottom Bar + Expandable */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-lg">
        {/* Collapsed bar */}
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => setShowSummary(!showSummary)}
            className="flex items-center gap-1 text-sm text-foreground"
          >
            <span className="font-semibold">
              Total: ${totalAmount.toFixed(2)}
            </span>
            {showSummary ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </button>
          <Button asChild size="sm" className="gap-1">
            <Link to="/checkout">
              Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Expanded summary */}
        {showSummary && (
          <div className="px-4 pb-4 space-y-2 border-t border-border pt-3">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Subtotal ({cart.totalItems} items)</span>
              <span>${cart.totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Shipping</span>
              <span
                className={
                  shippingCost === 0 ? "text-green-500 font-medium" : ""
                }
              >
                {shippingCost === 0 ? "Free" : `$${shippingCost.toFixed(2)}`}
              </span>
            </div>
            {shippingCost > 0 && (
              <div className="bg-muted/50 rounded-lg p-2 text-xs text-muted-foreground flex items-center gap-2">
                <Truck className="h-3 w-3 shrink-0" />
                Add ${(50 - cart.totalAmount).toFixed(2)} more for free shipping
              </div>
            )}
          </div>
        )}
      </div>

      {/* Spacer for mobile fixed bottom bar */}
      <div className="lg:hidden h-16" />
    </div>
  );
};

export default Cart;
