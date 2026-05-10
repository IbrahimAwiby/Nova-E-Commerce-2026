import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Search,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  DollarSign,
  User,
  Calendar,
  Hash,
  Filter,
  AlertTriangle,
  MapPin,
  CreditCard,
  Banknote,
  ShoppingBag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { Order, Pagination } from "@/types";

const statusConfig: Record<
  string,
  { icon: any; color: string; bg: string; border: string }
> = {
  pending: {
    icon: Clock,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/30",
  },
  processing: {
    icon: Loader2,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
  },
  shipped: {
    icon: Truck,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    border: "border-purple-500/30",
  },
  delivered: {
    icon: CheckCircle,
    color: "text-green-500",
    bg: "bg-green-500/10",
    border: "border-green-500/30",
  },
  cancelled: {
    icon: XCircle,
    color: "text-destructive",
    bg: "bg-destructive/10",
    border: "border-destructive/30",
  },
};

const AdminOrders = () => {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [paid, setPaid] = useState("");
  const [search, setSearch] = useState("");
  const [statusConfirm, setStatusConfirm] = useState<{
    order: Order;
    newStatus: string;
  } | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data } = useQuery({
    queryKey: ["admin-orders", page, status, paid, search],
    queryFn: async () => {
      const q = new URLSearchParams({ page: String(page), limit: "15" });
      if (status) q.set("status", status);
      if (paid) q.set("isPaid", paid);
      if (search) q.set("search", search);
      return unwrap<{ orders: Order[]; pagination: Pagination }>(
        await api.get(`/orders/admin/all?${q}`),
      );
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      unwrap(await api.put(`/orders/${id}/status`, { orderStatus: status })),
    onSuccess: () => {
      toast.success("Order status updated");
      setStatusConfirm(null);
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error updating order"),
  });

  const handleStatusChange = (order: Order, newStatus: string) => {
    if (newStatus === "cancelled" || order.orderStatus === "cancelled") {
      setStatusConfirm({ order, newStatus });
    } else {
      update.mutate({ id: order._id, status: newStatus });
    }
  };

  const getStatusBadge = (orderStatus: string) => {
    const config = statusConfig[orderStatus] || statusConfig.pending;
    const Icon = config.icon;
    return (
      <Badge
        className={`${config.bg} ${config.color} border ${config.border} gap-1.5 font-normal`}
      >
        <Icon className="h-3 w-3" />
        <span className="capitalize">{orderStatus}</span>
      </Badge>
    );
  };

  const statusCounts = data?.orders?.reduce(
    (acc: Record<string, number>, order) => {
      acc[order.orderStatus] = (acc[order.orderStatus] || 0) + 1;
      return acc;
    },
    {},
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Orders
          </h1>
          <p className="text-muted-foreground text-sm">
            {data?.pagination.total ?? 0} total orders
          </p>
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search order ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 w-40 md:w-48 bg-background border-input"
            />
          </div>
          <Select
            value={status || "all"}
            onValueChange={(v) => {
              setStatus(v === "all" ? "" : v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[130px] bg-background border-input">
              <Filter className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {[
                "pending",
                "processing",
                "shipped",
                "delivered",
                "cancelled",
              ].map((s) => (
                <SelectItem key={s} value={s} className="capitalize">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={paid || "all"}
            onValueChange={(v) => {
              setPaid(v === "all" ? "" : v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[130px] bg-background border-input">
              <DollarSign className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue placeholder="Payment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All payments</SelectItem>
              <SelectItem value="true">Paid</SelectItem>
              <SelectItem value="false">Unpaid</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Status Overview Cards */}
      {statusCounts && Object.keys(statusCounts).length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {Object.entries(statusCounts).map(([statusKey, count]) => {
            const config = statusConfig[statusKey] || statusConfig.pending;
            const Icon = config.icon;
            return (
              <Card
                key={statusKey}
                className={`p-3 border-border ${config.bg} cursor-pointer hover:shadow-sm transition-shadow`}
                onClick={() => {
                  setStatus(status === statusKey ? "" : statusKey);
                  setPage(1);
                }}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${config.color}`} />
                  <div>
                    <div className="text-xs text-muted-foreground capitalize">
                      {statusKey}
                    </div>
                    <div className="font-semibold text-foreground">{count}</div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Table */}
      <Card className="overflow-hidden border-border">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Order ID</TableHead>
                <TableHead className="hidden sm:table-cell">Customer</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="hidden sm:table-cell">Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.orders?.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-12 text-muted-foreground"
                  >
                    <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    No orders found
                  </TableCell>
                </TableRow>
              )}
              {data?.orders?.map((o) => {
                const config =
                  statusConfig[o.orderStatus] || statusConfig.pending;
                return (
                  <TableRow
                    key={o._id}
                    className="group cursor-pointer"
                    onClick={() => setSelectedOrder(o)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Hash className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-mono text-xs font-medium text-foreground">
                          {o._id.slice(-8).toUpperCase()}
                        </span>
                      </div>
                      {/* Mobile: show customer name below */}
                      <div className="sm:hidden text-xs text-muted-foreground mt-1">
                        {typeof o.user === "object" && o.user
                          ? `${o.user.firstName} ${o.user.lastName}`
                          : "-"}
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {typeof o.user === "object" && o.user ? (
                        <div>
                          <div className="font-medium text-foreground text-sm">
                            {o.user.firstName} {o.user.lastName}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {o.user.email}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="text-sm text-muted-foreground">
                        {new Date(o.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className="font-semibold text-foreground">
                        ${o.totalAmount.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell>
                      {o.isPaid ? (
                        <Badge className="bg-green-500/10 text-green-500 border-green-500/30 gap-1 font-normal">
                          <CheckCircle className="h-3 w-3" />
                          Paid
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="gap-1 font-normal text-muted-foreground"
                        >
                          <Clock className="h-3 w-3" />
                          Unpaid
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div
                        className="flex items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {getStatusBadge(o.orderStatus)}
                        <Select
                          value={o.orderStatus}
                          onValueChange={(v) => handleStatusChange(o, v)}
                        >
                          <SelectTrigger className="w-8 h-8 p-0 border-0 bg-transparent hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                            <config.icon className="h-3.5 w-3.5 text-muted-foreground" />
                          </SelectTrigger>
                          <SelectContent align="end">
                            {[
                              "pending",
                              "processing",
                              "shipped",
                              "delivered",
                              "cancelled",
                            ].map((s) => (
                              <SelectItem
                                key={s}
                                value={s}
                                className="capitalize"
                                disabled={s === o.orderStatus}
                              >
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Pagination */}
      {data && data.pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <div className="flex gap-1">
            {Array.from({ length: data.pagination.pages }, (_, i) => i + 1).map(
              (num) => (
                <Button
                  key={num}
                  variant={page === num ? "default" : "outline"}
                  size="sm"
                  className="w-9"
                  onClick={() => setPage(num)}
                >
                  {num}
                </Button>
              ),
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.pagination.pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* ========== ORDER DETAIL POPUP ========== */}
      <Dialog
        open={!!selectedOrder}
        onOpenChange={(o) => !o && setSelectedOrder(null)}
      >
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-foreground">
                  <Hash className="h-4 w-4 text-muted-foreground" />
                  Order #{selectedOrder._id.slice(-8).toUpperCase()}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                {/* Status & Payment */}
                <div className="flex flex-wrap gap-2">
                  {getStatusBadge(selectedOrder.orderStatus)}
                  {selectedOrder.isPaid ? (
                    <Badge className="bg-green-500/10 text-green-500 border-green-500/30 gap-1">
                      Paid
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1">
                      Unpaid
                    </Badge>
                  )}
                  <Badge variant="secondary" className="capitalize gap-1">
                    {selectedOrder.paymentMethod === "card" ? (
                      <CreditCard className="h-3 w-3" />
                    ) : (
                      <Banknote className="h-3 w-3" />
                    )}
                    {selectedOrder.paymentMethod}
                  </Badge>
                </div>

                {/* Customer Info */}
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-1">
                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                    {typeof selectedOrder.user === "object" &&
                    selectedOrder.user
                      ? `${selectedOrder.user.firstName} ${selectedOrder.user.lastName}`
                      : "Customer"}
                  </div>
                  {typeof selectedOrder.user === "object" &&
                    selectedOrder.user && (
                      <div className="text-xs text-muted-foreground">
                        {selectedOrder.user.email}
                      </div>
                    )}
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-1">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                    Shipping Address
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {selectedOrder.shippingAddress.street}
                    <br />
                    {selectedOrder.shippingAddress.city},{" "}
                    {selectedOrder.shippingAddress.state}{" "}
                    {selectedOrder.shippingAddress.zipCode}
                    <br />
                    {selectedOrder.shippingAddress.country}
                  </p>
                </div>

                {/* Items */}
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-2">
                    <ShoppingBag className="h-3.5 w-3.5 text-muted-foreground" />
                    Items ({selectedOrder.items.length})
                  </div>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-2 rounded-lg border border-border"
                      >
                        <img
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          className="h-12 w-12 rounded object-cover bg-muted shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-foreground truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            ${item.price.toFixed(2)} × {item.quantity}
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-foreground shrink-0">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Price Breakdown */}
                <Separator />
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>
                      $
                      {(
                        selectedOrder.totalAmount -
                        (selectedOrder.shippingPrice || 0) -
                        (selectedOrder.taxPrice || 0)
                      ).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span>
                      ${(selectedOrder.shippingPrice || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax</span>
                    <span>${(selectedOrder.taxPrice || 0).toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-foreground">
                    <span>Total</span>
                    <span>${selectedOrder.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Status Change Confirmation Dialog */}
      <AlertDialog
        open={!!statusConfirm}
        onOpenChange={(o) => !o && setStatusConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Change Order Status
            </AlertDialogTitle>
            <AlertDialogDescription>
              {statusConfirm?.newStatus === "cancelled" ? (
                <>
                  Are you sure you want to{" "}
                  <strong className="text-destructive">cancel</strong> order #
                  {statusConfirm?.order._id.slice(-8).toUpperCase()}? This will
                  restore the stock quantities.
                </>
              ) : (
                <>
                  Reopen cancelled order #
                  {statusConfirm?.order._id.slice(-8).toUpperCase()}? This will
                  change its status to{" "}
                  <strong className="capitalize">
                    {statusConfirm?.newStatus}
                  </strong>
                  .
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                statusConfirm &&
                update.mutate({
                  id: statusConfirm.order._id,
                  status: statusConfirm.newStatus,
                })
              }
              disabled={update.isPending}
              className={
                statusConfirm?.newStatus === "cancelled"
                  ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  : ""
              }
            >
              {update.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              {update.isPending
                ? "Processing..."
                : statusConfirm?.newStatus === "cancelled"
                  ? "Cancel order"
                  : "Change status"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminOrders;
