import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Sparkles,
  Eye,
  EyeOff,
  Check,
  X,
  Loader2,
  ArrowRight,
  Shield,
} from "lucide-react";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const getStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strength = getStrength(form.password);
  const strengthPercent = (strength / 5) * 100;

  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong", "Very Strong"][
    strength
  ];
  const strengthColor = [
    "",
    "bg-destructive",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-blue-500",
    "bg-green-500",
  ][strength];
  const strengthTextColor = [
    "",
    "text-destructive",
    "text-orange-500",
    "text-yellow-500",
    "text-blue-500",
    "text-green-500",
  ][strength];

  const checks = [
    { label: "At least 8 characters", valid: form.password.length >= 8 },
    { label: "One uppercase letter", valid: /[A-Z]/.test(form.password) },
    { label: "One lowercase letter", valid: /[a-z]/.test(form.password) },
    { label: "One number", valid: /[0-9]/.test(form.password) },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9]/.test(form.password),
    },
  ];

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailRe = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,4})+$/;
    if (form.firstName.trim().length < 2)
      return toast.error("First name must be at least 2 characters");
    if (form.lastName.trim().length < 2)
      return toast.error("Last name must be at least 2 characters");
    if (!emailRe.test(form.email))
      return toast.error("Please enter a valid email address");
    if (form.password.length < 8)
      return toast.error("Password must be at least 8 characters");

    setLoading(true);
    try {
      await register(form);
      toast.success(
        "Account created! Please check your email to verify your account. 📧",
        {
          duration: 6000,
        },
      );
      navigate("/");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    `mt-1.5 bg-background border-input text-foreground placeholder:text-muted-foreground transition-all ${
      focusedField === field ? "ring-2 ring-primary/20 border-primary" : ""
    }`;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 -right-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-md relative border-border bg-card shadow-lg">
        <CardContent className="p-8">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Sparkles className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-center text-foreground mb-2">
            Create account
          </h1>
          <p className="text-muted-foreground text-center mb-6 text-sm">
            Join thousands of happy shoppers
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            {/* Names */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-foreground text-sm font-medium">
                  First name
                </Label>
                <Input
                  required
                  value={form.firstName}
                  onChange={(e) =>
                    setForm({ ...form, firstName: e.target.value })
                  }
                  onFocus={() => setFocusedField("firstName")}
                  onBlur={() => setFocusedField(null)}
                  className={inputClass("firstName")}
                  placeholder="Ibrahim"
                  autoComplete="given-name"
                />
              </div>
              <div>
                <Label className="text-foreground text-sm font-medium">
                  Last name
                </Label>
                <Input
                  required
                  value={form.lastName}
                  onChange={(e) =>
                    setForm({ ...form, lastName: e.target.value })
                  }
                  onFocus={() => setFocusedField("lastName")}
                  onBlur={() => setFocusedField(null)}
                  className={inputClass("lastName")}
                  placeholder="Hassan"
                  autoComplete="family-name"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <Label className="text-foreground text-sm font-medium">
                Email
              </Label>
              <Input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                className={inputClass("email")}
                placeholder="awiby@example.com"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <Label className="text-foreground text-sm font-medium">
                Password
              </Label>
              <div className="relative mt-1.5">
                <Input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  className={`pr-10 ${inputClass("password")}`}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Password Strength */}
              {form.password.length > 0 && (
                <div className="mt-3 space-y-2 animate-in slide-in-from-top-2">
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${strengthColor} transition-all duration-300 rounded-full`}
                      style={{ width: `${strengthPercent}%` }}
                    />
                  </div>

                  {strength > 0 && (
                    <div className="flex items-center gap-1.5">
                      <Shield className={`h-3.5 w-3.5 ${strengthTextColor}`} />
                      <p className={`text-xs ${strengthTextColor} font-medium`}>
                        {strengthLabel} password
                      </p>
                    </div>
                  )}

                  <div className="space-y-1">
                    {checks.map((check, i) => (
                      <div
                        key={i}
                        className={`flex items-center gap-2 text-xs transition-colors ${
                          check.valid
                            ? "text-green-500"
                            : "text-muted-foreground"
                        }`}
                      >
                        {check.valid ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <X className="h-3 w-3" />
                        )}
                        {check.label}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-11 text-base font-semibold group relative overflow-hidden"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-3 text-muted-foreground">or</span>
            </div>
          </div>

          {/* Footer */}
          <p className="text-sm text-center mt-6 text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary font-medium hover:underline underline-offset-4 transition-all"
            >
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
