import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { api, unwrap } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  Clock,
  CheckCircle2,
  Truck,
  PackageCheck,
  PackageX,
  ArrowLeft,
  Hash,
  Calendar,
  DollarSign,
  MapPin,
  Mail,
  User,
  Phone,
  CreditCard,
  Banknote,
  ShoppingBag,
  ChevronRight,
} from "lucide-react";
import type { Order } from "@/types";

const statusConfig: Record<
  string,
  { icon: any; color: string; bg: string; border: string; label: string }
> = {
  pending: {
    icon: Clock,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/30",
    label: "Pending",
  },
  processing: {
    icon: Loader2,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    label: "Processing",
  },
  shipped: {
    icon: Truck,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    border: "border-purple-500/30",
    label: "Shipped",
  },
  delivered: {
    icon: PackageCheck,
    color: "text-green-500",
    bg: "bg-green-500/10",
    border: "border-green-500/30",
    label: "Delivered",
  },
  cancelled: {
    icon: PackageX,
    color: "text-destructive",
    bg: "bg-destructive/10",
    border: "border-destructive/30",
    label: "Cancelled",
  },
};

const OrderDetail = () => {
  const { id } = useParams();

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: async () => unwrap<Order>(await api.get(`/orders/${id}`)),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="container px-4 py-20 text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto text-muted-foreground" />
        <p className="mt-4 text-muted-foreground">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container px-4 py-20 text-center">
        <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-bold text-foreground mb-2">
          Order not found
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          The order you're looking for doesn't exist or you don't have access.
        </p>
        <Button asChild>
          <Link to="/orders">Back to orders</Link>
        </Button>
      </div>
    );
  }

  const config = statusConfig[order.orderStatus] || statusConfig.pending;
  const StatusIcon = config.icon;
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shipping = order.shippingPrice || 0;
  const tax = order.taxPrice || 0;

  const getStatusStep = (status: string) => {
    const steps = ["pending", "processing", "shipped", "delivered"];
    if (status === "cancelled") return -1;
    return steps.indexOf(status);
  };

  const statusStep = getStatusStep(order.orderStatus);

  return (
    <div className="container px-4 py-6 md:py-10 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button variant="outline" size="icon" asChild className="shrink-0">
          <Link to="/orders">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground">
            Order details
          </h1>
          <p className="text-muted-foreground text-sm">
            Order #{order._id.slice(-8).toUpperCase()}
          </p>
        </div>
      </div>

      {/* Status Banner */}
      <Card
        className={`p-4 md:p-5 mb-4 border-border ${config.bg} ${config.border}`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`h-10 w-10 rounded-full ${config.bg} flex items-center justify-center`}
          >
            <StatusIcon
              className={`h-5 w-5 ${config.color} ${order.orderStatus === "processing" ? "animate-spin" : ""}`}
            />
          </div>
          <div>
            <div className={`font-semibold ${config.color} capitalize`}>
              {config.label}
            </div>
            <div className="text-xs text-muted-foreground">
              {order.orderStatus === "pending" &&
                "Your order is being reviewed"}
              {order.orderStatus === "processing" &&
                "Your order is being prepared"}
              {order.orderStatus === "shipped" && "Your order is on the way"}
              {order.orderStatus === "delivered" &&
                "Order delivered successfully"}
              {order.orderStatus === "cancelled" &&
                "This order has been cancelled"}
            </div>
          </div>
        </div>
      </Card>

      {/* Progress Steps */}
      {statusStep >= 0 && (
        <Card className="p-4 md:p-5 mb-4 border-border">
          <div className="flex items-center justify-between gap-1">
            {[
              { step: "pending", icon: Clock, label: "Pending" },
              { step: "processing", icon: Loader2, label: "Processing" },
              { step: "shipped", icon: Truck, label: "Shipped" },
              { step: "delivered", icon: PackageCheck, label: "Delivered" },
            ].map((s, idx) => {
              const isCompleted = idx <= statusStep;
              const isCurrent = idx === statusStep;
              const StepIcon = s.icon;

              return (
                <div
                  key={s.step}
                  className="flex flex-col items-center gap-1.5 flex-1"
                >
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center ${
                      isCompleted
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    } ${isCurrent ? "ring-2 ring-primary/30 ring-offset-2 ring-offset-background" : ""}`}
                  >
                    <StepIcon
                      className={`h-4 w-4 ${
                        s.step === "processing" && isCurrent
                          ? "animate-spin"
                          : ""
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[10px] md:text-xs capitalize ${
                      isCompleted
                        ? "text-foreground font-medium"
                        : "text-muted-foreground"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <div className="grid gap-4">
        {/* Order Info */}
        <Card className="p-4 md:p-5 border-border">
          <h2 className="font-semibold text-foreground mb-3">
            Order information
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <Hash className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-muted-foreground">Order ID:</span>
              <span className="font-mono text-foreground font-medium">
                #{order._id.slice(-8).toUpperCase()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-muted-foreground">Date:</span>
              <span className="text-foreground">
                {new Date(order.createdAt).toLocaleString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-muted-foreground">Payment:</span>
              <Badge
                variant={order.isPaid ? "default" : "secondary"}
                className="gap-1"
              >
                {order.isPaid ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <Clock className="h-3 w-3" />
                )}
                {order.isPaid ? "Paid" : "Unpaid"}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              {order.paymentMethod === "card" ? (
                <CreditCard className="h-4 w-4 text-muted-foreground shrink-0" />
              ) : (
                <Banknote className="h-4 w-4 text-muted-foreground shrink-0" />
              )}
              <span className="text-muted-foreground">Method:</span>
              <span className="text-foreground capitalize">
                {order.paymentMethod}
              </span>
            </div>
          </div>
        </Card>

        {/* Shipping Address */}
        <Card className="p-4 md:p-5 border-border">
          <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            Shipping address
          </h2>
          <div className="text-sm text-foreground">
            <p className="font-medium">{order.shippingAddress.street}</p>
            <p className="text-muted-foreground">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.zipCode}
            </p>
            <p className="text-muted-foreground">
              {order.shippingAddress.country}
            </p>
          </div>
        </Card>

        {/* Items */}
        <Card className="p-4 md:p-5 border-border">
          <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            Items ({order.items.length})
          </h2>
          <div className="space-y-3">
            {order.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
              >
                <img
                  src={item.image || "/placeholder.svg"}
                  alt={item.name}
                  className="h-16 w-16 rounded-lg object-cover bg-muted shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder.svg";
                  }}
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item.product}`}
                    className="font-medium text-foreground hover:text-primary line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    ${item.price.toFixed(2)} × {item.quantity}
                  </div>
                </div>
                <div className="font-semibold text-foreground text-sm shrink-0">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Price Breakdown */}
        <Card className="p-4 md:p-5 border-border">
          <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            Price breakdown
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Shipping</span>
              <span className={shipping === 0 ? "text-green-500" : ""}>
                {shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <Separator className="bg-border" />
            <div className="flex justify-between font-semibold text-base text-foreground">
              <span>Total</span>
              <span>${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </Card>

        {/* Delivered/Cancelled timestamps */}
        {order.deliveredAt && (
          <Card className="p-4 border-border bg-green-500/5 border-green-500/30">
            <div className="flex items-center gap-2 text-sm text-green-500">
              <CheckCircle2 className="h-4 w-4" />
              Delivered on{" "}
              {new Date(order.deliveredAt).toLocaleString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </Card>
        )}
        {order.cancelledAt && (
          <Card className="p-4 border-border bg-destructive/5 border-destructive/30">
            <div className="flex items-center gap-2 text-sm text-destructive">
              <PackageX className="h-4 w-4" />
              Cancelled on{" "}
              {new Date(order.cancelledAt).toLocaleString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default OrderDetail;
