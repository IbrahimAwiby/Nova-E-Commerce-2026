import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  BarChart3,
  Box,
  FolderTree,
  LineChart,
  LogOut,
  Mail,
  Menu,
  ShoppingBag,
  Sparkles,
  Users,
  ChevronRight,
  Home,
  Settings,
  TrendingUp,
  Package,
  MessageSquare,
  UserCog,
  ArrowLeft,
  Store,
  Moon,
  Sun,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { cn } from "@/lib/utils";

const items = [
  {
    to: "/admin",
    end: true,
    label: "Dashboard",
    icon: BarChart3,
    description: "Overview & stats",
  },
  {
    to: "/admin/products",
    label: "Products",
    icon: Box,
    description: "Manage products",
  },
  {
    to: "/admin/categories",
    label: "Categories",
    icon: FolderTree,
    description: "Organize catalog",
  },
  {
    to: "/admin/orders",
    label: "Orders",
    icon: ShoppingBag,
    description: "Track orders",
  },
  {
    to: "/admin/users",
    label: "Users",
    icon: Users,
    description: "Manage users",
  },
  {
    to: "/admin/contacts",
    label: "Messages",
    icon: Mail,
    description: "Customer inquiries",
  },
  {
    to: "/admin/analytics",
    label: "Analytics",
    icon: LineChart,
    description: "Sales data",
  },
];

const SidebarContent = ({ onNav }: { onNav?: () => void }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Get unread messages count
  const { data: contactStats } = useQuery({
    queryKey: ["contact-stats"],
    queryFn: async () => {
      try {
        return unwrap<any>(await api.get("/contact/stats"));
      } catch {
        return { unreadCount: 0 };
      }
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Get pending orders count
  const { data: dashboardStats } = useQuery({
    queryKey: ["admin-dashboard-mini"],
    queryFn: async () => {
      try {
        return unwrap<any>(await api.get("/admin/dashboard"));
      } catch {
        return { stats: { activeOrders: 0 } };
      }
    },
    refetchInterval: 60000,
  });

  const unreadMessages = contactStats?.unreadCount || 0;
  const activeOrders = dashboardStats?.stats?.activeOrders || 0;

  const getAvatarUrl = () => {
    if (!user?.avatar) return undefined;
    if (typeof user.avatar === "string") return user.avatar;
    if (typeof user.avatar === "object" && "url" in user.avatar) {
      return (user.avatar as any).url;
    }
    return undefined;
  };

  return (
    <div className="flex flex-col h-full bg-card">
      {/* Logo */}
      <Link
        to="/"
        className="flex items-center gap-2.5 font-bold text-xl px-5 h-16 border-b border-border shrink-0 hover:bg-accent/50 transition-colors"
      >
        <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <span className="bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
            NOVA
          </span>
          <span className="ml-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
            Admin
          </span>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
        {items.map((it) => {
          const isActive = it.end
            ? location.pathname === it.to
            : location.pathname.startsWith(it.to);

          // Get badge count based on route
          let badgeCount: number | null = null;
          if (it.label === "Messages") badgeCount = unreadMessages;
          if (it.label === "Orders") badgeCount = activeOrders;

          return (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              onClick={onNav}
              className={({ isActive: active }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative",
                  active
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )
              }
            >
              {({ isActive: active }) => (
                <>
                  <it.icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-transform group-hover:scale-110",
                      active ? "text-primary-foreground" : "",
                    )}
                  />
                  <span className="flex-1">{it.label}</span>

                  {/* Badge */}
                  {badgeCount && badgeCount > 0 ? (
                    <Badge
                      className={cn(
                        "h-5 min-w-5 px-1.5 text-[10px] flex items-center justify-center rounded-full",
                        active
                          ? "bg-primary-foreground text-primary"
                          : "bg-primary text-primary-foreground",
                      )}
                    >
                      {badgeCount > 99 ? "99+" : badgeCount}
                    </Badge>
                  ) : null}

                  {/* Active indicator arrow */}
                  {active && <ChevronRight className="h-4 w-4 opacity-70" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Quick links */}
      <div className="px-3 pb-2">
        <Separator className="bg-border mb-2" />
        <Link
          to="/"
          onClick={onNav}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
        >
          <Store className="h-4 w-4 shrink-0" />
          <span>View store</span>
          <ArrowLeft className="h-3 w-3 ml-auto opacity-50" />
        </Link>
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-border shrink-0">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar className="h-8 w-8 ring-2 ring-border">
            <AvatarImage src={getAvatarUrl()} />
            <AvatarFallback className="text-xs bg-primary/10 text-primary font-medium">
              {user?.firstName?.[0]}
              {user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-foreground truncate">
              {user?.firstName} {user?.lastName}
            </div>
            <div className="text-xs text-muted-foreground truncate">
              {user?.email}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={() => {
              logout();
              navigate("/");
            }}
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export const AdminLayout = () => (
  <div className="min-h-screen flex bg-muted/20 dark:bg-background">
    {/* Desktop Sidebar */}
    <aside className="hidden lg:flex w-64 border-r border-border flex-col sticky top-0 h-screen shrink-0">
      <SidebarContent />
    </aside>

    {/* Main Content */}
    <div className="flex-1 flex flex-col min-w-0">
      {/* Top Header */}
      <header className="h-16 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-4 md:px-6 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          {/* Mobile menu trigger */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64">
              <SheetHeader className="sr-only">
                <SheetTitle>Navigation</SheetTitle>
              </SheetHeader>
              <SidebarContent />
            </SheetContent>
          </Sheet>

          <div>
            <h1 className="font-semibold text-foreground">Admin Panel</h1>
            <p className="text-xs text-muted-foreground hidden sm:block">
              Manage your store
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            asChild
            variant="outline"
            size="sm"
            className="hidden sm:flex gap-1.5"
          >
            <Link to="/">
              <Store className="h-3.5 w-3.5" />
              View store
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="sm:hidden"
            title="View store"
          >
            <Link to="/">
              <Store className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  </div>
);
