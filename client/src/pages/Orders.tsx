import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api, unwrap } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  Package,
  X,
  Loader2,
  Clock,
  CheckCircle2,
  Truck,
  PackageCheck,
  PackageX,
  ChevronRight,
  ShoppingBag,
  AlertTriangle,
  Calendar,
  Hash,
  DollarSign,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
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

const Orders = () => {
  const qc = useQueryClient();
  const [cancelConfirm, setCancelConfirm] = useState<Order | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => unwrap<{ orders: Order[] }>(await api.get("/orders")),
  });

  const cancel = useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.put(`/orders/${id}/cancel`)),
    onSuccess: () => {
      toast.success("Order cancelled");
      setCancelConfirm(null);
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Failed to cancel order"),
  });

  const getStatusBadge = (status: string) => {
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    return (
      <Badge
        className={`${config.bg} ${config.color} border ${config.border} gap-1.5 font-normal capitalize`}
      >
        <Icon
          className={`h-3 w-3 ${status === "processing" ? "animate-spin" : ""}`}
        />
        {config.label}
      </Badge>
    );
  };

  // Get status steps for progress indicator
  const getStatusStep = (status: string) => {
    const steps = ["pending", "processing", "shipped", "delivered"];
    if (status === "cancelled") return -1;
    return steps.indexOf(status);
  };

  if (isLoading) {
    return (
      <div className="container px-4 py-20 text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto text-muted-foreground" />
        <p className="mt-4 text-muted-foreground">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="container px-4 py-6 md:py-10 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
            My orders
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {data?.orders?.length || 0} order
            {(data?.orders?.length || 0) !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Empty State */}
      {!data?.orders?.length ? (
        <div className="text-center py-16 md:py-20">
          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
            No orders yet
          </h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
            You haven't placed any orders yet. Start shopping to see your orders
            here.
          </p>
          <Button asChild size="lg" className="gap-2">
            <Link to="/products">
              Start shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : (
        /* Orders List */
        <div className="space-y-4">
          {data.orders.map((o) => {
            const config = statusConfig[o.orderStatus] || statusConfig.pending;
            const StatusIcon = config.icon;
            const statusStep = getStatusStep(o.orderStatus);

            return (
              <Card
                key={o._id}
                className="border-border overflow-hidden hover:shadow-sm transition-shadow"
              >
                {/* Order Header */}
                <div className="p-4 md:p-5 flex flex-wrap items-center justify-between gap-3 bg-muted/30 border-b border-border">
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <Hash className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="font-mono text-sm font-medium text-foreground">
                        #{o._id.slice(-8).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(o.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(o.orderStatus)}
                    <span className="font-semibold text-foreground flex items-center gap-1">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      {o.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Progress Steps (for non-cancelled orders) */}
                {statusStep >= 0 && (
                  <div className="px-4 md:px-5 py-3 border-b border-border">
                    <div className="flex items-center justify-between gap-1">
                      {[
                        { step: "pending", icon: Clock, label: "Pending" },
                        {
                          step: "processing",
                          icon: Loader2,
                          label: "Processing",
                        },
                        { step: "shipped", icon: Truck, label: "Shipped" },
                        {
                          step: "delivered",
                          icon: PackageCheck,
                          label: "Delivered",
                        },
                      ].map((s, idx) => {
                        const isCompleted = idx <= statusStep;
                        const isCurrent = idx === statusStep;
                        const StepIcon = s.icon;

                        return (
                          <div
                            key={s.step}
                            className="flex flex-col items-center gap-1 flex-1 relative"
                          >
                            {/* Step circle */}
                            <div
                              className={`h-8 w-8 md:h-9 md:w-9 rounded-full flex items-center justify-center text-xs z-10 ${
                                isCompleted
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground"
                              } ${isCurrent ? "ring-2 ring-primary/30 ring-offset-2 ring-offset-background" : ""}`}
                            >
                              <StepIcon
                                className={`h-3.5 w-3.5 md:h-4 md:w-4 ${
                                  s.step === "processing" && isCurrent
                                    ? "animate-spin"
                                    : ""
                                }`}
                              />
                            </div>

                            {/* Label */}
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
                  </div>
                )}

                {/* Order Items */}
                <div className="p-4 md:p-5">
                  <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
                    {o.items.map((item, idx) => (
                      <Link
                        key={idx}
                        to={`/products/${item.product}`}
                        className="shrink-0 flex items-center gap-2 md:gap-3 p-2 border border-border rounded-lg hover:border-primary/50 hover:bg-accent/50 transition-all min-w-[200px]"
                      >
                        <img
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          className="h-14 w-14 md:h-16 md:w-16 rounded-lg object-cover bg-muted"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/placeholder.svg";
                          }}
                        />
                        <div className="text-sm min-w-0">
                          <div className="font-medium text-foreground line-clamp-1">
                            {item.name}
                          </div>
                          <div className="text-muted-foreground text-xs mt-0.5">
                            × {item.quantity}
                          </div>
                          <div className="text-foreground font-medium text-xs mt-0.5">
                            ${item.price.toFixed(2)}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-4 md:px-5 py-3 bg-muted/20 border-t border-border flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {typeof o.shippingAddress === "object"
                      ? `${o.shippingAddress.city}, ${o.shippingAddress.state}`
                      : "Address"}
                  </div>
                  <div className="flex items-center gap-2">
                    {o.orderStatus === "pending" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive text-xs h-8"
                        onClick={() => setCancelConfirm(o)}
                        disabled={cancel.isPending}
                      >
                        <X className="h-3 w-3 mr-1" />
                        Cancel
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      asChild
                      className="text-xs h-8"
                    >
                      <Link to={`/orders/${o._id}`}>
                        View details
                        <ChevronRight className="h-3 w-3 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <AlertDialog
        open={!!cancelConfirm}
        onOpenChange={(o) => !o && setCancelConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Cancel Order
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel order #
              {cancelConfirm?._id.slice(-8).toUpperCase()}? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep order</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => cancelConfirm && cancel.mutate(cancelConfirm._id)}
              disabled={cancel.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {cancel.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              {cancel.isPending ? "Cancelling..." : "Cancel order"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Orders;
