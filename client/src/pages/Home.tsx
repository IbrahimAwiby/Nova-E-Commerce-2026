import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api, unwrap } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  Sparkles,
  Truck,
  ShieldCheck,
  RotateCcw,
  FolderTree,
  Star,
  Zap,
  Users,
  Globe,
  Quote,
  ChevronRight,
} from "lucide-react";
import type { Product, Category } from "@/types";
import { imgUrl } from "@/lib/image";
import heroImg from "@/assets/hero.jpg";

const Home = () => {
  const { data: featured, isLoading: featuredLoading } = useQuery({
    queryKey: ["products-featured"],
    queryFn: async () => {
      try {
        return unwrap<{ products: Product[] } | Product[]>(
          await api.get("/products/featured"),
        );
      } catch {
        return unwrap<{ products: Product[] }>(
          await api.get("/products?limit=8&sort=newest"),
        );
      }
    },
  });

  const { data: latest } = useQuery({
    queryKey: ["products-latest"],
    queryFn: async () =>
      unwrap<{ products: Product[] }>(
        await api.get("/products?limit=8&sort=newest"),
      ),
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => unwrap<Category[]>(await api.get("/categories")),
  });

  const featuredList: Product[] = Array.isArray(featured)
    ? featured
    : (featured as any)?.products || [];
  const latestList: Product[] = latest?.products || [];

  const stats = [
    { value: "120K+", label: "Happy customers", icon: Users },
    { value: "50+", label: "Countries served", icon: Globe },
    { value: "4.9★", label: "Average rating", icon: Star },
    { value: "24/7", label: "Support", icon: ShieldCheck },
  ];

  const testimonials = [
    {
      text: "NOVA has completely changed how I shop online. The quality is unmatched and delivery is always fast.",
      author: "Jessica R.",
      role: "Verified Buyer",
    },
    {
      text: "Amazing customer service and beautiful packaging. Every order feels like a gift!",
      author: "Michael T.",
      role: "Loyal Customer",
    },
    {
      text: "The curated selection saves me so much time. I trust NOVA for all my shopping needs.",
      author: "Sarah L.",
      role: "Premium Member",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <img
            src={heroImg}
            alt=""
            className="h-full w-full object-cover opacity-30 dark:opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/30" />
        </div>

        {/* Animated blobs - Both left and right */}
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-primary/20 blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 h-72 w-72 rounded-full bg-chart-2/20 blur-3xl animate-pulse delay-500" />
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-primary/20 blur-3xl animate-pulse delay-700" />
        <div className="absolute -bottom-40 -left-40 h-72 w-72 rounded-full bg-chart-2/20 blur-3xl animate-pulse delay-1000" />

        <div className="container relative py-16 md:py-32 px-4 flex justify-center">
          <div className="max-w-3xl text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs sm:text-sm mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-primary font-medium">
                New Collection 2026
              </span>
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6">
              Shop the{" "}
              <span className="bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
                future
              </span>
              ,<br />
              delivered today.
            </h1>

            {/* Description */}
            <p className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto mb-8 leading-relaxed">
              Curated tech, fashion, and lifestyle products with lightning-fast
              delivery and unmatched quality.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3 justify-center">
              <Button asChild size="lg" className="gap-2 shadow-lg">
                <Link to="/products">
                  Shop now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/categories">
                  Browse categories
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container px-4 py-10 md:py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">
          {[
            {
              icon: Truck,
              title: "Free Shipping",
              desc: "On orders above $50",
            },
            {
              icon: ShieldCheck,
              title: "Secure Payment",
              desc: "100% safe checkout",
            },
            {
              icon: RotateCcw,
              title: "Easy Returns",
              desc: "30-day return policy",
            },
            { icon: Zap, title: "Fast Delivery", desc: "2-3 business days" },
          ].map((f) => (
            <div
              key={f.title}
              className="flex items-center gap-3 p-4 md:p-5 rounded-xl border border-border bg-card hover:shadow-md transition-all group"
            >
              <div className="h-10 w-10 md:h-12 md:w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                <f.icon className="h-5 w-5 md:h-6 md:w-6 text-primary" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm md:text-base text-foreground">
                  {f.title}
                </div>
                <div className="text-xs md:text-sm text-muted-foreground">
                  {f.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section className="container px-4 py-10 md:py-16">
          <div className="flex items-end justify-between mb-6 md:mb-8">
            <div>
              <h2 className="text-2xl md:text-4xl font-bold text-foreground">
                Shop by category
              </h2>
              <p className="text-muted-foreground mt-1 text-sm md:text-base">
                Find exactly what you're looking for
              </p>
            </div>
            <Button variant="ghost" asChild className="gap-1">
              <Link to="/categories">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
            {categories.slice(0, 12).map((c) => {
              const url = imgUrl(c.image as any, "small");
              const hasImg = url !== "/placeholder.svg";
              return (
                <Link
                  key={c._id}
                  to={`/categories/${c.slug}`}
                  className="group relative aspect-square rounded-xl overflow-hidden bg-muted border border-border hover:shadow-lg transition-all hover:-translate-y-1"
                >
                  {hasImg ? (
                    <img
                      src={url}
                      alt={c.name}
                      className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <FolderTree className="h-8 w-8 text-primary/30 group-hover:scale-110 transition-transform" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2 text-white font-semibold text-sm md:text-base line-clamp-1">
                    {c.name}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredList.length > 0 && (
        <section className="container px-4 py-10 md:py-16">
          <div className="flex items-end justify-between mb-6 md:mb-8">
            <div>
              <h2 className="text-2xl md:text-4xl font-bold text-foreground flex items-center gap-2">
                <Star className="h-7 w-7 fill-yellow-500 text-yellow-500" />
                Featured products
              </h2>
              <p className="text-muted-foreground mt-1 text-sm md:text-base">
                Hand-picked favourites for you
              </p>
            </div>
          </div>
          {featuredLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
              {featuredList.slice(0, 8).map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Latest Products */}
      <section className="container px-4 py-10 md:py-16">
        <div className="flex items-end justify-between mb-6 md:mb-8">
          <div>
            <h2 className="text-2xl md:text-4xl font-bold text-foreground">
              Trending now
            </h2>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">
              Fresh picks from our store
            </p>
          </div>
          <Button variant="ghost" asChild className="gap-1">
            <Link to="/products">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
          {latestList.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="container px-4 py-10 md:py-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-2">
            What our customers say
          </h2>
          <p className="text-muted-foreground text-sm">
            Join thousands of happy shoppers
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
          {testimonials.map((t) => (
            <Card
              key={t.author}
              className="p-5 md:p-6 border-border hover:shadow-md transition-all"
            >
              <Quote className="h-8 w-8 text-primary/30 mb-3" />
              <p className="text-foreground leading-relaxed text-sm mb-4 italic">
                "{t.text}"
              </p>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                  {t.author[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {t.author}
                  </p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container px-4 py-12 md:py-20">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary to-chart-2 p-8 md:p-16 text-primary-foreground shadow-xl">
          <div className="absolute -right-20 -bottom-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute top-10 right-40 h-32 w-32 rounded-full bg-white/5 blur-2xl" />
          <div className="relative max-w-2xl">
            <h3 className="text-2xl md:text-4xl font-bold mb-3">
              Ready to upgrade your lifestyle?
            </h3>
            <p className="opacity-90 mb-6 text-sm md:text-base leading-relaxed">
              Join thousands of happy customers shopping with NOVA today.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="font-semibold gap-2"
              >
                <Link to="/products">
                  Start shopping <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="bg-transparent border-white/30 text-white hover:bg-white/10 font-semibold"
              >
                <Link to="/register">Create account</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
