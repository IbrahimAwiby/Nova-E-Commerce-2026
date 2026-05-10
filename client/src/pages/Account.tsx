import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { useAuth } from "@/context/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { toast } from "sonner";
import {
  Camera,
  Trash2,
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  LogOut,
  Check,
  X,
  Plus,
  Shield,
  Eye,
  EyeOff,
  Pencil,
  Save,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { Address } from "@/types";

const Account = () => {
  const { user, refresh, logout } = useAuth();
  const qc = useQueryClient();

  const [profile, setProfile] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    phone: user?.phone || "",
  });

  const [pwd, setPwd] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [addr, setAddr] = useState<Address>({
    street: "",
    city: "",
    state: "",
    country: "",
    zipCode: "",
  });

  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [editAddr, setEditAddr] = useState<Address>({
    street: "",
    city: "",
    state: "",
    country: "",
    zipCode: "",
  });

  const [confirmDeleteAvatar, setConfirmDeleteAvatar] = useState(false);
  const [confirmDeleteAddress, setConfirmDeleteAddress] = useState<
    string | null
  >(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [avatarKey, setAvatarKey] = useState(Date.now());

  const getStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strength = getStrength(pwd.newPassword);
  const strengthPercent = (strength / 5) * 100;
  const strengthColor = [
    "",
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-blue-500",
    "bg-green-500",
  ][strength];

  const { data: addresses } = useQuery({
    queryKey: ["addresses"],
    queryFn: async () => unwrap<Address[]>(await api.get("/users/addresses")),
  });

  const updateProfile = useMutation({
    mutationFn: async () => {
      if (
        profile.phone?.trim() &&
        !/^\+?[\d\s\-\(\)]{7,20}$/.test(profile.phone)
      ) {
        throw new Error("Please enter a valid phone number");
      }
      return unwrap(await api.put("/auth/profile", profile));
    },
    onSuccess: () => {
      toast.success("Profile updated");
      refresh();
    },
    onError: (e: any) =>
      toast.error(
        e.response?.data?.message || e.message || "Error updating profile",
      ),
  });

  const changePassword = useMutation({
    mutationFn: async () => unwrap(await api.put("/auth/change-password", pwd)),
    onSuccess: () => {
      toast.success("Password changed");
      setPwd({ currentPassword: "", newPassword: "" });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error changing password"),
  });

  const addAddr = useMutation({
    mutationFn: async () => {
      if (
        !addr.street ||
        !addr.city ||
        !addr.state ||
        !addr.country ||
        !addr.zipCode
      ) {
        throw new Error("All address fields are required");
      }
      return unwrap(await api.post("/users/address", addr));
    },
    onSuccess: () => {
      toast.success("Address added");
      qc.invalidateQueries({ queryKey: ["addresses"] });
      setAddr({ street: "", city: "", state: "", country: "", zipCode: "" });
    },
    onError: (e: any) =>
      toast.error(
        e.response?.data?.message || e.message || "Error adding address",
      ),
  });

  const updateAddrMut = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Address }) => {
      return unwrap(await api.put(`/users/address/${id}`, data));
    },
    onSuccess: () => {
      toast.success("Address updated");
      qc.invalidateQueries({ queryKey: ["addresses"] });
      setEditingAddrId(null);
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error updating address"),
  });

  const delAddr = useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.delete(`/users/address/${id}`)),
    onSuccess: () => {
      toast.success("Address removed");
      qc.invalidateQueries({ queryKey: ["addresses"] });
      setConfirmDeleteAddress(null);
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error removing address"),
  });

  const uploadAvatar = useMutation({
    mutationFn: async (file: File) => {
      if (file.size > 2 * 1024 * 1024)
        throw new Error("Image must be less than 2MB");
      const fd = new FormData();
      fd.append("avatar", file);
      return unwrap(
        await api.post("/users/avatar", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        }),
      );
    },
    onSuccess: () => {
      toast.success("Avatar updated");
      setAvatarKey(Date.now());
      refresh();
    },
    onError: (e: any) =>
      toast.error(
        e.response?.data?.message || e.message || "Error uploading avatar",
      ),
  });

  const delAvatar = useMutation({
    mutationFn: async () => unwrap(await api.delete("/users/avatar")),
    onSuccess: () => {
      toast.success("Avatar removed");
      setAvatarKey(Date.now());
      refresh();
      setConfirmDeleteAvatar(false);
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error removing avatar"),
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadAvatar.mutate(file);
  };

  const startEditAddress = (a: Address) => {
    setEditingAddrId(a._id || null);
    setEditAddr({
      street: a.street || "",
      city: a.city || "",
      state: a.state || "",
      country: a.country || "",
      zipCode: a.zipCode || "",
    });
  };

  const cancelEditAddress = () => {
    setEditingAddrId(null);
    setEditAddr({ street: "", city: "", state: "", country: "", zipCode: "" });
  };

  const getAvatarUrl = () => {
    if (!user?.avatar) return undefined;
    if (typeof user.avatar === "string") return user.avatar;
    if (typeof user.avatar === "object" && "url" in user.avatar) {
      return (user.avatar as any).url;
    }
    return undefined;
  };

  // Common input styles for both modes
  const inputClass =
    "mt-1.5 bg-background border-input text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary";
  const cardClass = "bg-card border-border shadow-sm";
  const buttonPrimary =
    "bg-primary text-primary-foreground hover:bg-primary/90";
  const buttonOutline =
    "border-border text-foreground hover:bg-accent hover:text-accent-foreground";
  const labelClass = "text-foreground";
  const mutedText = "text-muted-foreground";
  const borderClass = "border-border";

  // Resend verification email mutation
  const resendVerification = useMutation({
    mutationFn: async () => {
      return unwrap(
        await api.post("/auth/resend-verification", { email: user?.email }),
      );
    },
    onSuccess: () => {
      toast.success("Verification email sent! Check your inbox.");
    },
    onError: (e: any) => {
      toast.error(
        e.response?.data?.message || "Failed to send verification email",
      );
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8 md:py-12 max-w-4xl mx-auto px-4">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">
          My account
        </h1>

        {/* Profile Header */}
        <Card className={`p-6 mb-6 ${cardClass}`}>
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative">
              <Avatar className="h-24 w-24 ring-2 ring-border">
                <AvatarImage src={getAvatarUrl()} key={avatarKey} />
                <AvatarFallback className="text-xl bg-muted text-muted-foreground">
                  {user?.firstName?.[0]}
                  {user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <label className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-primary flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors shadow-lg">
                {uploadAvatar.isPending ? (
                  <Loader2 className="h-4 w-4 text-primary-foreground animate-spin" />
                ) : (
                  <Camera className="h-4 w-4 text-primary-foreground" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                  disabled={uploadAvatar.isPending}
                />
              </label>
            </div>

            <div className="flex-1 text-center sm:text-left min-w-0">
              <div className="text-xl font-semibold text-foreground">
                {user?.firstName} {user?.lastName}
              </div>
              <div
                className={`flex items-center justify-center sm:justify-start gap-1.5 ${mutedText} text-sm mt-1`}
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="break-all">{user?.email}</span>
              </div>
              {user?.phone && (
                <div
                  className={`flex items-center justify-center sm:justify-start gap-1.5 ${mutedText} text-xs mt-1`}
                >
                  <Phone className="h-3 w-3 shrink-0" />
                  {user.phone}
                </div>
              )}
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-2 flex-wrap">
                <Badge variant="secondary" className="capitalize text-xs">
                  <Shield className="h-3 w-3 mr-1" />
                  {user?.role}
                </Badge>

                {/* Verification Status */}
                {user?.isVerified ? (
                  <Badge className="bg-green-500/10 text-green-500 border-green-500/30 text-xs gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified
                  </Badge>
                ) : (
                  <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/30 text-xs gap-1">
                    <AlertCircle className="h-3 w-3" />
                    Not verified
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {user?.avatar && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmDeleteAvatar(true)}
                  className="shrink-0 border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Remove
                </Button>
              )}

              {/* Resend Verification Button */}
              {!user?.isVerified && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => resendVerification.mutate()}
                  disabled={resendVerification.isPending}
                  className="shrink-0 border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/10 hover:border-yellow-500"
                >
                  {resendVerification.isPending ? (
                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                  ) : (
                    <Mail className="h-3 w-3 mr-1" />
                  )}
                  {resendVerification.isPending ? "Sending..." : "Verify email"}
                </Button>
              )}
            </div>
          </div>
        </Card>

        <Tabs defaultValue="profile">
          <TabsList className="w-full sm:w-auto flex-wrap h-auto bg-muted border border-border p-1 rounded-lg">
            {["profile", "addresses", "security"].map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="capitalize data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card className={`p-6 mt-4 ${cardClass}`}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProfile.mutate();
                }}
                className="space-y-4"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label
                      className={`flex items-center gap-1.5 ${labelClass}`}
                    >
                      <User className="h-3.5 w-3.5" /> First name
                    </Label>
                    <Input
                      value={profile.firstName}
                      onChange={(e) =>
                        setProfile({ ...profile, firstName: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <Label
                      className={`flex items-center gap-1.5 ${labelClass}`}
                    >
                      <User className="h-3.5 w-3.5" /> Last name
                    </Label>
                    <Input
                      value={profile.lastName}
                      onChange={(e) =>
                        setProfile({ ...profile, lastName: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label
                      className={`flex items-center gap-1.5 ${labelClass}`}
                    >
                      <Phone className="h-3.5 w-3.5" /> Phone
                    </Label>
                    <Input
                      value={profile.phone}
                      onChange={(e) => {
                        const value = e.target.value.replace(
                          /[^\d\s\-\+\(\)]/g,
                          "",
                        );
                        setProfile({ ...profile, phone: value });
                      }}
                      className={inputClass}
                      placeholder="+1 (555) 000-0000"
                    />
                    {profile.phone &&
                      !/^\+?[\d\s\-\(\)]{7,20}$/.test(profile.phone) && (
                        <p className="text-destructive text-xs mt-1">
                          Please enter a valid phone number
                        </p>
                      )}
                  </div>
                </div>
                <Button
                  type="submit"
                  className={buttonPrimary}
                  disabled={updateProfile.isPending}
                >
                  {updateProfile.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : null}
                  {updateProfile.isPending ? "Saving..." : "Save changes"}
                </Button>
              </form>
            </Card>
          </TabsContent>

          {/* Addresses Tab */}
          <TabsContent value="addresses">
            <Card className={`p-6 mt-4 ${cardClass}`}>
              <h2
                className={`font-semibold text-lg text-foreground mb-4 flex items-center gap-2`}
              >
                <MapPin className="h-5 w-5" /> Saved addresses
              </h2>

              <div className="space-y-2 mb-6">
                {addresses?.length ? (
                  addresses.map((a) => (
                    <div
                      key={a._id}
                      className={`p-4 border ${borderClass} rounded-lg bg-accent/50`}
                    >
                      {editingAddrId === a._id ? (
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div className="sm:col-span-2">
                            <Label className={labelClass}>Street</Label>
                            <Input
                              required
                              value={editAddr.street}
                              onChange={(e) =>
                                setEditAddr({
                                  ...editAddr,
                                  street: e.target.value,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <Label className={labelClass}>City</Label>
                            <Input
                              required
                              value={editAddr.city}
                              onChange={(e) =>
                                setEditAddr({
                                  ...editAddr,
                                  city: e.target.value,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <Label className={labelClass}>State</Label>
                            <Input
                              required
                              value={editAddr.state}
                              onChange={(e) =>
                                setEditAddr({
                                  ...editAddr,
                                  state: e.target.value,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <Label className={labelClass}>Country</Label>
                            <Input
                              required
                              value={editAddr.country}
                              onChange={(e) =>
                                setEditAddr({
                                  ...editAddr,
                                  country: e.target.value,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <Label className={labelClass}>Zip Code</Label>
                            <Input
                              required
                              value={editAddr.zipCode}
                              onChange={(e) =>
                                setEditAddr({
                                  ...editAddr,
                                  zipCode: e.target.value,
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div className="sm:col-span-2 flex gap-2 justify-end">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={cancelEditAddress}
                              className={buttonOutline}
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() =>
                                a._id &&
                                updateAddrMut.mutate({
                                  id: a._id,
                                  data: editAddr,
                                })
                              }
                              disabled={updateAddrMut.isPending}
                              className={buttonPrimary}
                            >
                              <Save className="h-3.5 w-3.5 mr-1.5" />{" "}
                              {updateAddrMut.isPending ? "Saving..." : "Save"}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-foreground">
                              {a.street}
                            </div>
                            <div className={`${mutedText} text-sm mt-1`}>
                              {a.city}, {a.state} {a.zipCode}, {a.country}
                            </div>
                            {a.isDefault && (
                              <span className="inline-block mt-2 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                                Default
                              </span>
                            )}
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => startEditAddress(a)}
                              className="text-muted-foreground hover:text-primary hover:bg-primary/10"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                a._id && setConfirmDeleteAddress(a._id)
                              }
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <MapPin className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className={mutedText}>No addresses saved yet</p>
                  </div>
                )}
              </div>

              <h3
                className={`font-semibold text-foreground mb-3 flex items-center gap-2`}
              >
                <Plus className="h-4 w-4" /> Add new address
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addAddr.mutate();
                }}
                className="grid sm:grid-cols-2 gap-3"
              >
                <div className="sm:col-span-2">
                  <Label className={labelClass}>Street</Label>
                  <Input
                    required
                    value={addr.street}
                    onChange={(e) =>
                      setAddr({ ...addr, street: e.target.value })
                    }
                    className={inputClass}
                    placeholder="123 Main St"
                  />
                </div>
                <div>
                  <Label className={labelClass}>City</Label>
                  <Input
                    required
                    value={addr.city}
                    onChange={(e) => setAddr({ ...addr, city: e.target.value })}
                    className={inputClass}
                    placeholder="New York"
                  />
                </div>
                <div>
                  <Label className={labelClass}>State</Label>
                  <Input
                    required
                    value={addr.state}
                    onChange={(e) =>
                      setAddr({ ...addr, state: e.target.value })
                    }
                    className={inputClass}
                    placeholder="NY"
                  />
                </div>
                <div>
                  <Label className={labelClass}>Country</Label>
                  <Input
                    required
                    value={addr.country}
                    onChange={(e) =>
                      setAddr({ ...addr, country: e.target.value })
                    }
                    className={inputClass}
                    placeholder="USA"
                  />
                </div>
                <div>
                  <Label className={labelClass}>Zip Code</Label>
                  <Input
                    required
                    value={addr.zipCode}
                    onChange={(e) =>
                      setAddr({ ...addr, zipCode: e.target.value })
                    }
                    className={inputClass}
                    placeholder="10001"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button
                    type="submit"
                    className={`w-full ${buttonPrimary}`}
                    disabled={addAddr.isPending}
                  >
                    {addAddr.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : null}
                    {addAddr.isPending ? "Adding..." : "Add address"}
                  </Button>
                </div>
              </form>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security">
            <Card className={`p-6 mt-4 space-y-6 ${cardClass}`}>
              <div>
                <h2
                  className={`font-semibold text-lg text-foreground mb-4 flex items-center gap-2`}
                >
                  <Lock className="h-5 w-5" /> Change password
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    changePassword.mutate();
                  }}
                  className="space-y-3 max-w-md"
                >
                  <div>
                    <Label className={labelClass}>Current password</Label>
                    <div className="relative mt-1.5">
                      <Input
                        type={showCurrentPassword ? "text" : "password"}
                        required
                        value={pwd.currentPassword}
                        onChange={(e) =>
                          setPwd({ ...pwd, currentPassword: e.target.value })
                        }
                        className={`pr-10 ${inputClass}`}
                        placeholder="Enter current password"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showCurrentPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <Label className={labelClass}>New password</Label>
                    <div className="relative mt-1.5">
                      <Input
                        type={showNewPassword ? "text" : "password"}
                        required
                        minLength={8}
                        value={pwd.newPassword}
                        onChange={(e) =>
                          setPwd({ ...pwd, newPassword: e.target.value })
                        }
                        className={`pr-10 ${inputClass}`}
                        placeholder="Enter new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {pwd.newPassword.length > 0 && (
                      <div className="mt-2">
                        <div className="h-1 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full ${strengthColor} transition-all duration-300 rounded-full`}
                            style={{ width: `${strengthPercent}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                          {[
                            {
                              label: "8+ chars",
                              valid: pwd.newPassword.length >= 8,
                            },
                            {
                              label: "Uppercase",
                              valid: /[A-Z]/.test(pwd.newPassword),
                            },
                            {
                              label: "Lowercase",
                              valid: /[a-z]/.test(pwd.newPassword),
                            },
                            {
                              label: "Number",
                              valid: /[0-9]/.test(pwd.newPassword),
                            },
                            {
                              label: "Special",
                              valid: /[^A-Za-z0-9]/.test(pwd.newPassword),
                            },
                          ].map((check, i) => (
                            <div
                              key={i}
                              className={`flex items-center gap-1 text-xs ${check.valid ? "text-green-500" : mutedText}`}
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

                  <Button
                    type="submit"
                    className={buttonPrimary}
                    disabled={changePassword.isPending}
                  >
                    {changePassword.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : null}
                    {changePassword.isPending
                      ? "Updating..."
                      : "Update password"}
                  </Button>
                </form>
              </div>

              <div className="border-t border-border pt-4">
                <Button
                  variant="outline"
                  onClick={() => setConfirmLogout(true)}
                  className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive"
                >
                  <LogOut className="h-4 w-4 mr-2" /> Sign out
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Delete Avatar Dialog */}
      <AlertDialog
        open={confirmDeleteAvatar}
        onOpenChange={setConfirmDeleteAvatar}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" /> Remove
              Avatar
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove your profile picture? This cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => delAvatar.mutate()}
              disabled={delAvatar.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {delAvatar.isPending ? "Removing..." : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Address Dialog */}
      <AlertDialog
        open={!!confirmDeleteAddress}
        onOpenChange={(open) => !open && setConfirmDeleteAddress(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" /> Delete
              Address
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this address? This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                confirmDeleteAddress && delAddr.mutate(confirmDeleteAddress)
              }
              disabled={delAddr.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {delAddr.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Logout Dialog */}
      <AlertDialog open={confirmLogout} onOpenChange={setConfirmLogout}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <LogOut className="h-5 w-5" /> Sign Out
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to sign out of your account?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => logout()}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Account;
