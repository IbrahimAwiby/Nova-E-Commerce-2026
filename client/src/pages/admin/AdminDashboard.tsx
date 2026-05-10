import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api, unwrap } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Activity,
  DollarSign,
  Mail,
  Package,
  ShoppingBag,
  Users,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Clock,
  Star,
  ChevronRight,
  Inbox,
  PackageCheck,
  PackageX,
  Loader2,
  BarChart3,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
  Area,
  AreaChart,
  Legend,
} from "recharts";

const AdminDashboard = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => unwrap<any>(await api.get("/admin/dashboard")),
  });

  const { data: contactStats } = useQuery({
    queryKey: ["contact-stats"],
    queryFn: async () => {
      try {
        return unwrap<any>(await api.get("/contact/stats"));
      } catch {
        return null;
      }
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="p-4 md:p-5">
              <Skeleton className="h-4 w-20 mb-3" />
              <Skeleton className="h-8 w-16" />
            </Card>
          ))}
        </div>
        <Card className="p-4 md:p-6">
          <Skeleton className="h-6 w-32 mb-4" />
          <Skeleton className="h-72 w-full" />
        </Card>
      </div>
    );
  }

  const stats = data?.stats || {};
  const chart = (data?.revenueChart || []).map((r: any) => ({
    name: `${String(r._id.month).padStart(2, "0")}/${r._id.year}`,
    revenue: r.revenue,
    orders: r.orders,
  }));

  const monthlyRevenue = stats.monthlyRevenue ?? 0;
  const monthlyOrders = stats.monthlyOrders ?? 0;
  const totalUsers = stats.totalUsers ?? 0;
  const totalProducts = stats.totalProducts ?? 0;
  const totalOrders = stats.totalOrders ?? 0;
  const activeOrders = stats.activeOrders ?? 0;

  const cards = [
    {
      label: "Total Users",
      value: totalUsers,
      icon: Users,
      color: "bg-blue-500/10 text-blue-500",
      iconBg: "bg-blue-500",
      link: "/admin/users",
    },
    {
      label: "Total Products",
      value: totalProducts,
      icon: Package,
      color: "bg-green-500/10 text-green-500",
      iconBg: "bg-green-500",
      link: "/admin/products",
    },
    {
      label: "Active Orders",
      value: activeOrders,
      icon: Activity,
      color: "bg-yellow-500/10 text-yellow-500",
      iconBg: "bg-yellow-500",
      link: "/admin/orders",
    },
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      color: "bg-purple-500/10 text-purple-500",
      iconBg: "bg-purple-500",
      link: "/admin/orders",
    },
    {
      label: "Monthly Revenue",
      value: `$${monthlyRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: "bg-emerald-500/10 text-emerald-500",
      iconBg: "bg-emerald-500",
      link: "/admin/analytics",
    },
    {
      label: "Unread Messages",
      value: contactStats?.unreadCount ?? 0,
      icon: Mail,
      color: "bg-red-500/10 text-red-500",
      iconBg: "bg-red-500",
      link: "/admin/contacts",
      pulse: (contactStats?.unreadCount ?? 0) > 0,
    },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
          <p className="text-sm font-medium text-foreground mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-muted-foreground">{entry.name}:</span>
              <span className="font-semibold text-foreground">
                {entry.name === "Revenue" ? "$" : ""}
                {entry.value?.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // Get status colors for order badges
  const getStatusBadge = (status: string) => {
    const config: Record<string, { color: string; icon: any }> = {
      pending: {
        color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/30",
        icon: Clock,
      },
      processing: {
        color: "bg-blue-500/10 text-blue-500 border-blue-500/30",
        icon: Activity,
      },
      shipped: {
        color: "bg-purple-500/10 text-purple-500 border-purple-500/30",
        icon: PackageCheck,
      },
      delivered: {
        color: "bg-green-500/10 text-green-500 border-green-500/30",
        icon: Package,
      },
      cancelled: {
        color: "bg-destructive/10 text-destructive border-destructive/30",
        icon: PackageX,
      },
    };
    const c = config[status] || config.pending;
    const Icon = c.icon;
    return (
      <Badge className={`${c.color} border gap-1 font-normal capitalize`}>
        <Icon className="h-3 w-3" />
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          Dashboard
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back! Here's what's happening with your store.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
        {cards.map((c) => {
          const content = (
            <Card className="p-4 md:p-5 border-border hover:shadow-md transition-all cursor-pointer group relative overflow-hidden">
              {/* Background decoration */}
              <div
                className={`absolute top-0 right-0 w-20 h-20 -mr-6 -mt-6 rounded-full ${c.iconBg} opacity-10 group-hover:opacity-20 transition-opacity`}
              />

              <div className="relative">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs md:text-sm text-muted-foreground truncate">
                      {c.label}
                    </p>
                    <p className="text-lg md:text-2xl font-bold text-foreground mt-1">
                      {c.value}
                    </p>
                  </div>
                  <div
                    className={`h-9 w-9 rounded-xl ${c.iconBg} flex items-center justify-center shrink-0`}
                  >
                    <c.icon
                      className={`h-4 w-4 text-white ${c.pulse ? "animate-pulse" : ""}`}
                    />
                  </div>
                </div>
              </div>
            </Card>
          );
          return c.link ? (
            <Link key={c.label} to={c.link}>
              {content}
            </Link>
          ) : (
            <div key={c.label}>{content}</div>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <Card className="p-4 md:p-6 border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Revenue overview
          </h2>
          <Button variant="outline" size="sm" asChild>
            <Link to="/admin/analytics" className="gap-1">
              Full analytics
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chart}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="100%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="hsl(var(--chart-2))"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="100%"
                    stopColor="hsl(var(--chart-2))"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="name"
                className="text-xs text-muted-foreground"
                tick={{ fontSize: 12 }}
              />
              <YAxis
                className="text-xs text-muted-foreground"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => (
                  <span className="text-sm text-foreground">{value}</span>
                )}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#revenueGrad)"
                name="Revenue"
              />
              <Area
                type="monotone"
                dataKey="orders"
                stroke="hsl(var(--chart-2))"
                strokeWidth={2}
                fill="url(#ordersGrad)"
                name="Orders"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Bottom Grid */}
      <div className="grid lg:grid-cols-2 gap-4 md:gap-6">
        {/* Top Products */}
        <Card className="p-4 md:p-6 border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Top products
            </h2>
            <Button variant="ghost" size="sm" asChild className="gap-1">
              <Link to="/admin/products">
                View all
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="space-y-3">
            {(data?.topProducts || []).length > 0 ? (
              data?.topProducts.map((p: any, index: number) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-bold text-muted-foreground w-5">
                      #{index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground text-sm truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {p.totalSold} sold
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-sm text-foreground whitespace-nowrap">
                    ${p.revenue?.toFixed(2)}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Package className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">
                  No sales data yet
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Recent Orders */}
        <Card className="p-4 md:p-6 border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-blue-500" />
              Recent orders
            </h2>
            <Button variant="ghost" size="sm" asChild className="gap-1">
              <Link to="/admin/orders">
                View all
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="space-y-3">
            {(data?.recentOrders || []).length > 0 ? (
              data?.recentOrders.map((o: any) => (
                <div
                  key={o._id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                      #{o._id.slice(-6).toUpperCase()}
                    </span>
                    {getStatusBadge(o.orderStatus)}
                  </div>
                  <span className="font-semibold text-sm text-foreground whitespace-nowrap">
                    ${o.totalAmount?.toFixed(2)}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <ShoppingBag className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">No orders yet</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
