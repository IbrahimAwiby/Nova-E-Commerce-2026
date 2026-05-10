import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useState } from "react";
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  TrendingDown,
  Users,
  Package,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  PieChartIcon,
  Activity,
  Loader2,
  Calendar,
} from "lucide-react";

const COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const AdminAnalytics = () => {
  const [days, setDays] = useState("30");
  const [chartType, setChartType] = useState<"line" | "area">("area");

  const { data, isLoading } = useQuery({
    queryKey: ["sales-analytics", days],
    queryFn: async () =>
      unwrap<any>(await api.get(`/admin/analytics/sales?days=${days}`)),
  });

  const summary = data?.summary || {};
  const daily = (data?.dailySales || []).map((d: any) => ({
    date: d._id,
    revenue: d.revenue || 0,
    orders: d.orders || 0,
    avgOrderValue: d.avgOrderValue || 0,
  }));

  const totalRevenue = summary.totalRevenue ?? 0;
  const totalOrders = summary.totalOrders ?? 0;
  const avgOrderValue = summary.avgOrderValue ?? 0;

  // Calculate trends (compare first half vs second half)
  const midPoint = Math.floor(daily.length / 2);
  const firstHalf = daily.slice(0, midPoint);
  const secondHalf = daily.slice(midPoint);
  const firstHalfRevenue = firstHalf.reduce(
    (sum: number, d: any) => sum + d.revenue,
    0,
  );
  const secondHalfRevenue = secondHalf.reduce(
    (sum: number, d: any) => sum + d.revenue,
    0,
  );
  const revenueTrend =
    firstHalfRevenue > 0
      ? ((secondHalfRevenue - firstHalfRevenue) / firstHalfRevenue) * 100
      : 0;

  const firstHalfOrders = firstHalf.reduce(
    (sum: number, d: any) => sum + d.orders,
    0,
  );
  const secondHalfOrders = secondHalf.reduce(
    (sum: number, d: any) => sum + d.orders,
    0,
  );
  const ordersTrend =
    firstHalfOrders > 0
      ? ((secondHalfOrders - firstHalfOrders) / firstHalfOrders) * 100
      : 0;

  const cards = [
    {
      label: "Total Revenue",
      value: `$${totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      trend: revenueTrend,
      trendLabel: "vs previous period",
      color: "bg-blue-500/10 text-blue-500",
      iconBg: "bg-blue-500",
    },
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      trend: ordersTrend,
      trendLabel: "vs previous period",
      color: "bg-green-500/10 text-green-500",
      iconBg: "bg-green-500",
    },
    {
      label: "Avg Order Value",
      value: `$${avgOrderValue.toFixed(2)}`,
      icon: TrendingUp,
      trend: 0,
      trendLabel: "per order",
      color: "bg-purple-500/10 text-purple-500",
      iconBg: "bg-purple-500",
    },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
          <p className="text-sm font-medium text-foreground mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-muted-foreground">{entry.name}:</span>
              <span className="font-medium text-foreground">
                {entry.name === "revenue" ? "$" : ""}
                {entry.value?.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Sales analytics
          </h1>
          <p className="text-muted-foreground text-sm flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            Insights for the last {days} days
          </p>
        </div>
        <Select value={days} onValueChange={setDays}>
          <SelectTrigger className="w-36 bg-background border-input">
            <Calendar className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">7 days</SelectItem>
            <SelectItem value="30">30 days</SelectItem>
            <SelectItem value="90">90 days</SelectItem>
            <SelectItem value="365">1 year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((c) => (
          <Card
            key={c.label}
            className="p-6 border-border hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{c.label}</p>
                <p className="text-2xl font-bold text-foreground">{c.value}</p>
                {c.trend !== 0 && (
                  <div
                    className={`flex items-center gap-1 text-xs ${
                      c.trend > 0 ? "text-green-500" : "text-destructive"
                    }`}
                  >
                    {c.trend > 0 ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    <span>{Math.abs(c.trend).toFixed(1)}%</span>
                    <span className="text-muted-foreground">
                      {c.trendLabel}
                    </span>
                  </div>
                )}
                {c.trend === 0 && c.label === "Avg Order Value" && (
                  <p className="text-xs text-muted-foreground">
                    {c.trendLabel}
                  </p>
                )}
              </div>
              <div
                className={`h-10 w-10 rounded-xl ${c.iconBg} flex items-center justify-center`}
              >
                <c.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="p-4 md:p-6 border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-blue-500" />
              Revenue over time
            </h2>
            <div className="flex gap-1">
              <Button
                variant={chartType === "area" ? "default" : "outline"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => setChartType("area")}
              >
                Area
              </Button>
              <Button
                variant={chartType === "line" ? "default" : "outline"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => setChartType("line")}
              >
                Line
              </Button>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "area" ? (
                <AreaChart data={daily}>
                  <defs>
                    <linearGradient
                      id="revenueGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="hsl(var(--primary))"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="hsl(var(--primary))"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                  />
                  <XAxis
                    dataKey="date"
                    className="text-xs text-muted-foreground"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    className="text-xs text-muted-foreground"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#revenueGradient)"
                    name="revenue"
                  />
                </AreaChart>
              ) : (
                <LineChart data={daily}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                  />
                  <XAxis
                    dataKey="date"
                    className="text-xs text-muted-foreground"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    className="text-xs text-muted-foreground"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                    name="revenue"
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Orders Chart */}
        <Card className="p-4 md:p-6 border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-green-500" />
              Orders per day
            </h2>
            <Badge variant="secondary" className="gap-1">
              <Activity className="h-3 w-3" />
              {totalOrders} total
            </Badge>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-border"
                />
                <XAxis
                  dataKey="date"
                  className="text-xs text-muted-foreground"
                  tick={{ fontSize: 12 }}
                />
                <YAxis
                  className="text-xs text-muted-foreground"
                  tick={{ fontSize: 12 }}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="orders"
                  fill="hsl(var(--primary))"
                  radius={[6, 6, 0, 0]}
                  name="orders"
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Summary Stats */}
      {daily.length > 0 && (
        <Card className="p-4 md:p-6 border-border">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-500" />
            Quick stats
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="text-xs text-muted-foreground">
                Best day (revenue)
              </p>
              <p className="text-lg font-bold text-foreground mt-1">
                ${Math.max(...daily.map((d: any) => d.revenue)).toFixed(2)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="text-xs text-muted-foreground">Best day (orders)</p>
              <p className="text-lg font-bold text-foreground mt-1">
                {Math.max(...daily.map((d: any) => d.orders))}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="text-xs text-muted-foreground">Avg daily revenue</p>
              <p className="text-lg font-bold text-foreground mt-1">
                ${(totalRevenue / daily.length).toFixed(2)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="text-xs text-muted-foreground">Avg daily orders</p>
              <p className="text-lg font-bold text-foreground mt-1">
                {(totalOrders / daily.length).toFixed(1)}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Empty State */}
      {daily.length === 0 && !isLoading && (
        <Card className="p-12 border-border text-center">
          <BarChart3 className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No data yet
          </h3>
          <p className="text-muted-foreground">
            Sales data will appear here once orders start coming in.
          </p>
        </Card>
      )}
    </div>
  );
};

export default AdminAnalytics;
