import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCart, useClearCart } from "@/hooks/useCart";
import { toast } from "sonner";
import {
  MapPin,
  CreditCard,
  Banknote,
  Truck,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Package,
  DollarSign,
  Receipt,
  ChevronDown,
  ChevronUp,
  Plus,
  Home,
  Building,
  AlertCircle,
} from "lucide-react";
import type { Address } from "@/types";

const Checkout = () => {
  const navigate = useNavigate();
  const { data: cart } = useCart();
  const clearCart = useClearCart();
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card">("cash");
  const [addr, setAddr] = useState<Address>({
    street: "",
    city: "",
    state: "",
    country: "",
    zipCode: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [showMobileSummary, setShowMobileSummary] = useState(false);

  const { data: addresses } = useQuery({
    queryKey: ["addresses"],
    queryFn: async () => {
      try {
        return unwrap<Address[]>(await api.get("/users/addresses"));
      } catch {
        return [] as Address[];
      }
    },
  });

  const validateAddress = () => {
    const newErrors: Record<string, string> = {};
    if (!addr.street.trim()) newErrors.street = "Street is required";
    if (!addr.city.trim()) newErrors.city = "City is required";
    if (!addr.state.trim()) newErrors.state = "State is required";
    if (!addr.country.trim()) newErrors.country = "Country is required";
    if (!addr.zipCode.trim()) newErrors.zipCode = "Zip code is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const createOrder = useMutation({
    mutationFn: async () => {
      if (!validateAddress()) {
        throw new Error("Please fill in all address fields");
      }
      const items = cart!.items.map((i) => ({
        product: getProductId(i),
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        image: i.image || "/placeholder.svg",
      }));
      const subtotal = cart!.totalAmount;
      const shippingPrice = subtotal >= 50 ? 0 : 5;
      const taxPrice = +(subtotal * 0.08).toFixed(2);
      return unwrap(
        await api.post("/orders", {
          items,
          shippingAddress: addr,
          paymentMethod,
          taxPrice,
          shippingPrice,
        }),
      );
    },
    onSuccess: (order: any) => {
      toast.success("Order placed successfully!", {
        icon: <CheckCircle2 className="h-4 w-4 text-green-500" />,
      });
      clearCart.mutate();
      navigate(`/orders/${order._id || ""}`);
    },
    onError: (e: any) =>
      toast.error(
        e.response?.data?.message || e.message || "Failed to place order",
      ),
  });

  const getProductId = (item: any): string => {
    if (typeof item.product === "object" && item.product !== null) {
      return item.product._id || item.product.toString();
    }
    return item.product;
  };

  // Redirect if cart is empty
  if (!cart?.items?.length) {
    return (
      <div className="container px-4 py-16 text-center">
        <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">
          Your cart is empty
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          Add items to your cart before checking out.
        </p>
        <Button asChild>
          <Link to="/products">Browse products</Link>
        </Button>
      </div>
    );
  }

  const subtotal = cart.totalAmount;
  const shipping = subtotal >= 50 ? 0 : 5;
  const tax = +(subtotal * 0.08).toFixed(2);
  const total = subtotal + shipping + tax;

  return (
    <div className="container px-4 py-6 md:py-10 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
            Checkout
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Complete your order
          </p>
        </div>
        <Button variant="outline" size="sm" asChild className="hidden sm:flex">
          <Link to="/cart">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to cart
          </Link>
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          {/* Shipping Address */}
          <Card className="p-4 md:p-6 border-border">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <MapPin className="h-4 w-4 text-blue-500" />
              </div>
              <h2 className="font-semibold text-lg text-foreground">
                Shipping address
              </h2>
            </div>

            {/* Saved Addresses */}
            {addresses && addresses.length > 0 && (
              <div className="mb-4">
                <Label className="text-sm text-muted-foreground mb-2 block">
                  Saved addresses
                </Label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {addresses.map((a) => (
                    <button
                      type="button"
                      key={a._id}
                      onClick={() => {
                        setAddr(a);
                        setErrors({});
                        setShowNewAddress(false);
                      }}
                      className={`text-left p-3 rounded-lg border text-sm transition-all ${
                        addr.street === a.street && addr.city === a.city
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        {a.street === addr.street ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                        ) : (
                          <Home className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        )}
                        <span className="font-medium text-foreground truncate">
                          {a.street}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {a.city}, {a.state} {a.zipCode}
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewAddress(!showNewAddress)}
                  className="flex items-center gap-1 text-sm text-primary mt-2 hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  {showNewAddress ? "Use saved address" : "Enter new address"}
                </button>
              </div>
            )}

            {/* New Address Form */}
            {(showNewAddress || !addresses?.length) && (
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2 space-y-1.5">
                  <Label className="text-foreground">Street *</Label>
                  <Input
                    required
                    value={addr.street}
                    onChange={(e) => {
                      setAddr({ ...addr, street: e.target.value });
                      if (errors.street) setErrors({ ...errors, street: "" });
                    }}
                    className={`bg-background border-input ${
                      errors.street ? "border-destructive" : ""
                    }`}
                    placeholder="123 Main St"
                  />
                  {errors.street && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.street}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-foreground">City *</Label>
                  <Input
                    required
                    value={addr.city}
                    onChange={(e) => {
                      setAddr({ ...addr, city: e.target.value });
                      if (errors.city) setErrors({ ...errors, city: "" });
                    }}
                    className={`bg-background border-input ${
                      errors.city ? "border-destructive" : ""
                    }`}
                    placeholder="New York"
                  />
                  {errors.city && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.city}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-foreground">State *</Label>
                  <Input
                    required
                    value={addr.state}
                    onChange={(e) => {
                      setAddr({ ...addr, state: e.target.value });
                      if (errors.state) setErrors({ ...errors, state: "" });
                    }}
                    className={`bg-background border-input ${
                      errors.state ? "border-destructive" : ""
                    }`}
                    placeholder="NY"
                  />
                  {errors.state && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.state}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-foreground">Country *</Label>
                  <Input
                    required
                    value={addr.country}
                    onChange={(e) => {
                      setAddr({ ...addr, country: e.target.value });
                      if (errors.country) setErrors({ ...errors, country: "" });
                    }}
                    className={`bg-background border-input ${
                      errors.country ? "border-destructive" : ""
                    }`}
                    placeholder="USA"
                  />
                  {errors.country && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.country}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-foreground">Zip code *</Label>
                  <Input
                    required
                    value={addr.zipCode}
                    onChange={(e) => {
                      setAddr({ ...addr, zipCode: e.target.value });
                      if (errors.zipCode) setErrors({ ...errors, zipCode: "" });
                    }}
                    className={`bg-background border-input ${
                      errors.zipCode ? "border-destructive" : ""
                    }`}
                    placeholder="10001"
                  />
                  {errors.zipCode && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.zipCode}
                    </p>
                  )}
                </div>
              </div>
            )}
          </Card>

          {/* Payment Method */}
          <Card className="p-4 md:p-6 border-border">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                <CreditCard className="h-4 w-4 text-green-500" />
              </div>
              <h2 className="font-semibold text-lg text-foreground">
                Payment method
              </h2>
            </div>

            <RadioGroup
              value={paymentMethod}
              onValueChange={(v) => setPaymentMethod(v as any)}
              className="space-y-2"
            >
              <label
                htmlFor="cash"
                className={`flex items-center gap-3 p-3 md:p-4 rounded-lg border cursor-pointer transition-all ${
                  paymentMethod === "cash"
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <RadioGroupItem value="cash" id="cash" />
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-green-500/10 flex items-center justify-center shrink-0">
                    <Banknote className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      Cash on delivery
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Pay when you receive your order
                    </div>
                  </div>
                </div>
              </label>

              <label
                htmlFor="card"
                className={`flex items-center gap-3 p-3 md:p-4 rounded-lg border cursor-pointer transition-all ${
                  paymentMethod === "card"
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <RadioGroupItem value="card" id="card" />
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                    <CreditCard className="h-5 w-5 text-purple-500" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">
                      Card (Stripe)
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Secure payment via credit/debit card
                    </div>
                  </div>
                </div>
              </label>
            </RadioGroup>
          </Card>

          {/* Back button mobile */}
          <Button
            variant="outline"
            size="sm"
            asChild
            className="sm:hidden w-full"
          >
            <Link to="/cart">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to cart
            </Link>
          </Button>
        </div>

        {/* Right Column - Order Summary (Desktop) */}
        <div className="hidden lg:block lg:col-span-1">
          <Card className="p-6 border-border sticky top-24">
            <h2 className="font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
              <Receipt className="h-5 w-5 text-muted-foreground" />
              Order summary
            </h2>

            {/* Items */}
            <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
              {cart.items.map((i) => (
                <div
                  key={getProductId(i)}
                  className="flex justify-between text-sm gap-2"
                >
                  <span className="text-muted-foreground line-clamp-1 flex-1">
                    {i.name} <span className="text-xs">×{i.quantity}</span>
                  </span>
                  <span className="text-foreground shrink-0">
                    ${(i.price * i.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <Separator className="bg-border mb-3" />

            {/* Totals */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span
                  className={shipping === 0 ? "text-green-500 font-medium" : ""}
                >
                  {shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              {shipping > 0 && (
                <div className="bg-muted/50 rounded-lg p-2 text-xs text-muted-foreground flex items-center gap-2">
                  <Truck className="h-3 w-3 shrink-0" />
                  Add ${(50 - subtotal).toFixed(2)} more for free shipping
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <Separator className="bg-border" />
              <div className="flex justify-between font-semibold text-base text-foreground pt-1">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              onClick={() => createOrder.mutate()}
              className="w-full mt-6 gap-2"
              size="lg"
              disabled={createOrder.isPending}
            >
              {createOrder.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Placing order...
                </>
              ) : (
                <>
                  Place order
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border">
              <div className="text-center">
                <ShieldCheck className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                <span className="text-[10px] text-muted-foreground">
                  Secure
                </span>
              </div>
              <div className="text-center">
                <Truck className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                <span className="text-[10px] text-muted-foreground">
                  Fast delivery
                </span>
              </div>
              <div className="text-center">
                <Package className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                <span className="text-[10px] text-muted-foreground">
                  Trackable
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Mobile Order Summary - Fixed Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-lg">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => setShowMobileSummary(!showMobileSummary)}
            className="flex items-center gap-1 text-sm text-foreground"
          >
            <span className="font-semibold">Total: ${total.toFixed(2)}</span>
            {showMobileSummary ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </button>
          <Button
            onClick={() => createOrder.mutate()}
            size="sm"
            className="gap-1"
            disabled={createOrder.isPending}
          >
            {createOrder.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Place order
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>

        {showMobileSummary && (
          <div className="px-4 pb-4 space-y-2 border-t border-border pt-3">
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {cart.items.map((i) => (
                <div
                  key={getProductId(i)}
                  className="flex justify-between text-xs text-muted-foreground"
                >
                  <span className="truncate flex-1">
                    {i.name} ×{i.quantity}
                  </span>
                  <span>${(i.price * i.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <Separator className="bg-border" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Shipping</span>
              <span className={shipping === 0 ? "text-green-500" : ""}>
                {shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Spacer for mobile fixed bottom bar */}
      <div className="lg:hidden h-16" />
    </div>
  );
};

export default Checkout;
