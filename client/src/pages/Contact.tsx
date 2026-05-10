import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import {
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Loader2,
  CheckCircle2,
  Clock,
  Globe,
  Heart,
  AlertCircle,
  User,
  AtSign,
  FileText,
  MessageSquare,
} from "lucide-react";
import contactImg from "@/assets/contact.jpg";

const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/;
const EMAIL_REGEX = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,4})+$/;

const faqs = [
  {
    q: "How long does shipping take?",
    a: "Standard delivery is 2–5 business days. Express orders ship within 24h. International shipping may take 7-14 business days depending on your location.",
  },
  {
    q: "What is your return policy?",
    a: "30 days hassle-free returns on all unopened items. Simply initiate a return from your orders page. Refunds are processed within 5 business days of receiving the returned item.",
  },
  {
    q: "Do you ship internationally?",
    a: "Yes! We ship to over 50 countries worldwide. Shipping fees are calculated at checkout based on your location and order weight.",
  },
  {
    q: "How can I track my order?",
    a: "After your purchase, you'll receive a confirmation email with a tracking link. You can also view your order status anytime in your Orders page under My Account.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit/debit cards (Visa, Mastercard, Amex) through Stripe, and cash on delivery in selected countries.",
  },
];

const Contact = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user ? `${user.firstName} ${user.lastName}` : "",
    email: user?.email || "",
    phone: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (form.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }
    if (!EMAIL_REGEX.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (form.phone && !PHONE_REGEX.test(form.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }
    if (form.subject.trim().length < 3) {
      newErrors.subject = "Subject must be at least 3 characters";
    }
    if (form.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const send = useMutation({
    mutationFn: async () => {
      if (!validateForm()) {
        throw new Error("Please fix the form errors");
      }
      return unwrap(await api.post("/contact", form));
    },
    onSuccess: () => {
      toast.success(
        "Message sent successfully! We'll get back to you within 24 hours.",
        {
          icon: <CheckCircle2 className="h-4 w-4 text-green-500" />,
        },
      );
      setForm({
        name: user ? `${user.firstName} ${user.lastName}` : "",
        email: user?.email || "",
        phone: "",
        subject: "",
        message: "",
      });
      setErrors({});
    },
    onError: (e: any) => {
      toast.error(
        e.response?.data?.message || e.message || "Failed to send message",
      );
    },
  });

  const handleChange = (field: string, value: string) => {
    setForm({ ...form, [field]: value });
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <img
            src={contactImg}
            alt="Customer support"
            className="h-full w-full object-cover opacity-15 dark:opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>
        <div className="container relative py-16 md:py-24 text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 mb-5">
            <MessageCircle className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-3">
            We're here to help
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm md:text-base">
            Questions, feedback, or partnership ideas — drop us a line and our
            team will respond within 24 hours.
          </p>
        </div>
      </section>

      {/* Contact Info + Form */}
      <div className="container py-12 grid lg:grid-cols-3 gap-6 max-w-6xl">
        {/* Contact Info Cards */}
        <div className="space-y-4 lg:col-span-1">
          {[
            {
              icon: Mail,
              label: "Email us",
              value: "support@nova.shop",
              sub: "We reply within 24 hours",
              color: "bg-blue-500/10 text-blue-500",
            },
            {
              icon: Phone,
              label: "Call us",
              value: "+1 (555) 123-4567",
              sub: "Mon-Fri, 9am-6pm EST",
              color: "bg-green-500/10 text-green-500",
            },
            {
              icon: MapPin,
              label: "Visit us",
              value: "123 Commerce St, NYC",
              sub: "Come say hello!",
              color: "bg-purple-500/10 text-purple-500",
            },
          ].map((c) => (
            <Card
              key={c.label}
              className="p-5 border-border hover:shadow-md transition-all group"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`h-10 w-10 rounded-lg ${c.color} flex items-center justify-center shrink-0`}
                >
                  <c.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    {c.label}
                  </div>
                  <div className="font-semibold text-foreground mt-0.5">
                    {c.value}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {c.sub}
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {/* Availability Card */}
          <Card className="p-5 border-border bg-muted/30">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">
                Response time
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Most inquiries receive a response within 2-4 hours during business
              days. Complex issues may take up to 24 hours.
            </p>
          </Card>
        </div>

        {/* Contact Form */}
        <Card className="p-5 md:p-8 lg:col-span-2 border-border shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-foreground mb-1">
              Send us a message
            </h2>
            <p className="text-sm text-muted-foreground">
              Fill out the form and we'll get back to you as soon as possible.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send.mutate();
            }}
            className="space-y-4"
          >
            {/* Name & Email */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-foreground">
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                  Name *
                </Label>
                <Input
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className={`bg-background border-input ${
                    errors.name
                      ? "border-destructive focus:border-destructive"
                      : ""
                  }`}
                  placeholder="Your full name"
                />
                {errors.name && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.name}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-foreground">
                  <AtSign className="h-3.5 w-3.5 text-muted-foreground" />
                  Email *
                </Label>
                <Input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className={`bg-background border-input ${
                    errors.email
                      ? "border-destructive focus:border-destructive"
                      : ""
                  }`}
                  placeholder="your@email.com"
                />
                {errors.email && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Phone & Subject */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-foreground">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                  Phone{" "}
                  <span className="text-muted-foreground text-xs">
                    (optional)
                  </span>
                </Label>
                <Input
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className={`bg-background border-input ${
                    errors.phone
                      ? "border-destructive focus:border-destructive"
                      : ""
                  }`}
                  placeholder="+1 555 000 0000"
                />
                {errors.phone && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.phone}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5 text-foreground">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                  Subject *
                </Label>
                <Input
                  required
                  minLength={3}
                  maxLength={200}
                  value={form.subject}
                  onChange={(e) => handleChange("subject", e.target.value)}
                  className={`bg-background border-input ${
                    errors.subject
                      ? "border-destructive focus:border-destructive"
                      : ""
                  }`}
                  placeholder="What's this about?"
                />
                {errors.subject && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.subject}
                  </p>
                )}
              </div>
            </div>

            {/* Message */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-foreground">
                <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                Message *
              </Label>
              <Textarea
                required
                minLength={10}
                maxLength={5000}
                rows={6}
                value={form.message}
                onChange={(e) => handleChange("message", e.target.value)}
                className={`bg-background border-input resize-none ${
                  errors.message
                    ? "border-destructive focus:border-destructive"
                    : ""
                }`}
                placeholder="Tell us how we can help..."
              />
              <div className="flex justify-between items-center">
                {errors.message ? (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.message}
                  </p>
                ) : (
                  <span />
                )}
                <span className="text-xs text-muted-foreground">
                  {form.message.length}/5000
                </span>
              </div>
            </div>

            {/* Submit */}
            <div className="flex items-center gap-3 pt-2">
              <Button
                type="submit"
                size="lg"
                className="gap-2"
                disabled={send.isPending}
              >
                {send.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send message
                    <Send className="h-4 w-4" />
                  </>
                )}
              </Button>
              {send.isSuccess && (
                <p className="text-sm text-green-500 flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" />
                  Sent successfully!
                </p>
              )}
            </div>
          </form>
        </Card>
      </div>

      {/* FAQ Section */}
      <section className="container max-w-3xl pb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            Frequently asked questions
          </h2>
          <p className="text-muted-foreground text-sm mt-2">
            Quick answers to common questions.
          </p>
        </div>
        <Card className="border-border overflow-hidden">
          <Accordion type="single" collapsible className="px-4">
            {faqs.map((f, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="border-border"
              >
                <AccordionTrigger className="text-foreground hover:text-primary transition-colors text-left text-sm md:text-base">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>
      </section>

      {/* Bottom CTA */}
      <section className="container max-w-2xl pb-16 text-center">
        <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
          <Heart className="h-4 w-4 text-red-500" />
          <span>We typically respond within</span>
          <span className="font-semibold text-foreground">24 hours</span>
        </div>
      </section>
    </div>
  );
};

export default Contact;
