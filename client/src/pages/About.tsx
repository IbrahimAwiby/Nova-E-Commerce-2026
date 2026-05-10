import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import {
  Award,
  Heart,
  Leaf,
  Sparkles,
  Truck,
  Users,
  Globe,
  Shield,
  Zap,
  Star,
  ChevronRight,
  Quote,
  Instagram,
  Twitter,
  Github,
  ArrowRight,
} from "lucide-react";
import aboutImg from "@/assets/about.jpg";

const values = [
  {
    icon: Award,
    title: "Quality first",
    desc: "Every product is hand-picked and tested by our team to ensure the highest standards.",
    color: "bg-blue-500",
  },
  {
    icon: Leaf,
    title: "Sustainable",
    desc: "Eco-friendly packaging and ethical suppliers — we care about our planet.",
    color: "bg-green-500",
  },
  {
    icon: Heart,
    title: "Customer love",
    desc: "Real humans, real support — available 24/7 across all channels for you.",
    color: "bg-red-500",
  },
  {
    icon: Truck,
    title: "Fast delivery",
    desc: "Lightning-fast worldwide shipping with real-time tracking on every order.",
    color: "bg-purple-500",
  },
];

const stats = [
  { value: "120K+", label: "Happy customers", icon: Users },
  { value: "4.9★", label: "Average rating", icon: Star },
  { value: "50+", label: "Countries served", icon: Globe },
  { value: "24/7", label: "Support", icon: Shield },
];

const team = [
  {
    name: "Alex Chen",
    role: "Founder & CEO",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
  },
  {
    name: "Sarah Miller",
    role: "Head of Design",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face",
  },
  {
    name: "James Wilson",
    role: "Tech Lead",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face",
  },
  {
    name: "Emily Davis",
    role: "Customer Success",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face",
  },
];

const testimonials = [
  {
    text: "NOVA has completely changed how I shop online. The quality is unmatched.",
    author: "Jessica R.",
    role: "Verified Buyer",
  },
  {
    text: "Fast shipping, beautiful packaging, and amazing customer service. 10/10!",
    author: "Michael T.",
    role: "Loyal Customer",
  },
  {
    text: "The curated selection saves me so much time. Everything is just perfect.",
    author: "Sarah L.",
    role: "Premium Member",
  },
];

const About = () => (
  <div>
    {/* Hero Section */}
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0">
        <img
          src={aboutImg}
          alt="Our team"
          className="h-full w-full object-cover opacity-20 dark:opacity-10"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
      </div>
      <div className="container relative py-16 md:py-28 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs mb-5">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-primary font-medium">About NOVA</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-5">
          Crafting the{" "}
          <span className="bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
            future
          </span>{" "}
          of shopping.
        </h1>
        <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
          NOVA is a modern marketplace built around quality, design, and a
          relentless focus on the customer experience. We partner with the
          world's most thoughtful brands to bring you a curated edit of products
          you'll truly love.
        </p>
        <div className="flex gap-3 mt-6">
          <Button asChild size="lg" className="gap-2">
            <Link to="/products">
              Shop now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link to="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
    </section>

    {/* Stats Section */}
    <section className="container py-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card
            key={s.label}
            className="p-6 text-center border-border hover:shadow-lg transition-all group"
          >
            <div className="flex justify-center mb-3">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <s.icon className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="text-3xl md:text-4xl font-bold text-foreground">
              {s.value}
            </div>
            <div className="text-xs md:text-sm text-muted-foreground mt-1">
              {s.label}
            </div>
          </Card>
        ))}
      </div>
    </section>

    {/* Values Section */}
    <section className="container py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Badge variant="secondary" className="mb-3">
          Our values
        </Badge>
        <h2 className="text-2xl md:text-4xl font-bold text-foreground">
          What we stand for
        </h2>
        <p className="text-muted-foreground mt-2">
          The principles that guide every decision we make.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {values.map((v) => (
          <Card
            key={v.title}
            className="p-6 border-border hover:shadow-lg transition-all group hover:-translate-y-1"
          >
            <div
              className={`h-11 w-11 rounded-xl ${v.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
            >
              <v.icon className="h-5 w-5 text-white" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">{v.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {v.desc}
            </p>
          </Card>
        ))}
      </div>
    </section>

    {/* Team Section */}
    <section className="container py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Badge variant="secondary" className="mb-3">
          Our team
        </Badge>
        <h2 className="text-2xl md:text-4xl font-bold text-foreground">
          Meet the people behind NOVA
        </h2>
        <p className="text-muted-foreground mt-2">
          A passionate team dedicated to bringing you the best shopping
          experience.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {team.map((member) => (
          <Card
            key={member.name}
            className="p-6 text-center border-border hover:shadow-lg transition-all group"
          >
            <div className="relative mx-auto w-24 h-24 mb-4">
              <img
                src={member.image}
                alt={member.name}
                className="w-24 h-24 rounded-full object-cover ring-2 ring-border group-hover:ring-primary/30 transition-all"
              />
              <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-green-500 ring-2 ring-background flex items-center justify-center">
                <Zap className="h-3 w-3 text-white" />
              </div>
            </div>
            <h3 className="font-semibold text-foreground">{member.name}</h3>
            <p className="text-sm text-muted-foreground">{member.role}</p>
          </Card>
        ))}
      </div>
    </section>

    {/* Testimonials */}
    <section className="container py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Badge variant="secondary" className="mb-3">
          Testimonials
        </Badge>
        <h2 className="text-2xl md:text-4xl font-bold text-foreground">
          What our customers say
        </h2>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {testimonials.map((t) => (
          <Card
            key={t.author}
            className="p-6 border-border hover:shadow-lg transition-all"
          >
            <Quote className="h-8 w-8 text-primary/30 mb-3" />
            <p className="text-foreground leading-relaxed mb-4 italic">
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

    {/* CTA Section */}
    <section className="container pb-16 pt-4">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary to-chart-2 p-8 md:p-14 text-primary-foreground shadow-lg">
        {/* Background decorations */}
        <div className="absolute -right-20 -bottom-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute top-10 right-40 h-32 w-32 rounded-full bg-white/5 blur-2xl" />

        <div className="relative max-w-2xl">
          <Users className="h-9 w-9 mb-3 opacity-80" />
          <h3 className="text-2xl md:text-4xl font-bold mb-3">
            Join our journey
          </h3>
          <p className="opacity-90 mb-6 text-sm md:text-base leading-relaxed">
            Discover the curated edit loved by 120,000+ shoppers worldwide. Sign
            up today and get 10% off your first order.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="font-semibold gap-2"
            >
              <Link to="/products">
                Shop the collection
                <ChevronRight className="h-4 w-4" />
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

    {/* Footer Social */}
    <section className="container pb-16 text-center">
      <p className="text-sm text-muted-foreground mb-4">Follow us on</p>
      <div className="flex justify-center gap-3">
        {[Instagram, Twitter, Github].map((Icon, i) => (
          <Button
            key={i}
            variant="outline"
            size="icon"
            className="rounded-full"
          >
            <Icon className="h-4 w-4" />
          </Button>
        ))}
      </div>
    </section>
  </div>
);

export default About;
