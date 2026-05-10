import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  DialogDescription,
} from "@/components/ui/dialog";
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
  ShieldOff,
  ShieldCheck,
  Trash2,
  Loader2,
  AlertTriangle,
  Users,
  UserX,
  UserCheck,
  Mail,
  Phone,
  Calendar,
  Hash,
  MapPin,
  Shield,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  Heart,
  Package,
} from "lucide-react";
import { toast } from "sonner";
import type { Pagination, User } from "@/types";

const AdminUsers = () => {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [blockConfirm, setBlockConfirm] = useState<User | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<User | null>(null);

  const { data } = useQuery({
    queryKey: ["admin-users", page, search],
    queryFn: async () => {
      const q = new URLSearchParams({ page: String(page), limit: "15" });
      if (search) q.set("search", search);
      return unwrap<{ users: User[]; pagination: Pagination }>(
        await api.get(`/admin/users?${q}`),
      );
    },
  });

  const block = useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.put(`/admin/users/${id}/block`)),
    onSuccess: () => {
      toast.success("User status updated");
      setBlockConfirm(null);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error updating user"),
  });

  const del = useMutation({
    mutationFn: async (id: string) => unwrap(await api.delete(`/users/${id}`)),
    onSuccess: () => {
      toast.success("User deleted");
      setDeleteConfirm(null);
      setSelectedUser(null);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error deleting user"),
  });

  const getAvatarUrl = (user: User) => {
    if (!user.avatar) return undefined;
    if (typeof user.avatar === "string") return user.avatar;
    if (typeof user.avatar === "object" && "url" in user.avatar) {
      return (user.avatar as any).url;
    }
    return undefined;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Users
          </h1>
          <p className="text-muted-foreground text-sm">
            {data?.pagination.total ?? 0} users registered
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9 w-64 bg-background border-input"
          />
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-border">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.users?.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-12 text-muted-foreground"
                  >
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    No users found
                  </TableCell>
                </TableRow>
              )}
              {data?.users?.map((u) => (
                <TableRow
                  key={u._id}
                  className="group cursor-pointer"
                  onClick={() => setSelectedUser(u)}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 ring-1 ring-border">
                        <AvatarImage src={getAvatarUrl(u)} />
                        <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                          {u.firstName?.[0]}
                          {u.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-foreground">
                          {u.firstName} {u.lastName}
                        </div>
                        {u.phone && (
                          <div className="text-xs text-muted-foreground">
                            {u.phone}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {u.email}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={u.role === "admin" ? "default" : "secondary"}
                      className="capitalize"
                    >
                      {u.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {u.isBlocked ? (
                      <Badge variant="destructive" className="gap-1">
                        <UserX className="h-3 w-3" />
                        Blocked
                      </Badge>
                    ) : (
                      <Badge className="bg-green-500/10 text-green-500 border-0 gap-1">
                        <UserCheck className="h-3 w-3" />
                        Active
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "-"}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <div className="flex gap-1">
                      {u.role !== "admin" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setBlockConfirm(u)}
                          title={u.isBlocked ? "Unblock user" : "Block user"}
                        >
                          {u.isBlocked ? (
                            <ShieldCheck className="h-4 w-4 text-green-500" />
                          ) : (
                            <ShieldOff className="h-4 w-4 text-yellow-500" />
                          )}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setDeleteConfirm(u)}
                        title="Delete user"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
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

      {/* ========== USER DETAIL POPUP ========== */}
      <Dialog
        open={!!selectedUser}
        onOpenChange={(o) => !o && setSelectedUser(null)}
      >
        <DialogContent className="max-w-md">
          {selectedUser && (
            <>
              <DialogHeader>
                <DialogTitle className="text-foreground">
                  User Details
                </DialogTitle>
                <DialogDescription>
                  Complete information about this user
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Avatar & Name */}
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 ring-2 ring-border">
                    <AvatarImage src={getAvatarUrl(selectedUser)} />
                    <AvatarFallback className="text-xl bg-primary/10 text-primary font-medium">
                      {selectedUser.firstName?.[0]}
                      {selectedUser.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">
                      {selectedUser.firstName} {selectedUser.lastName}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge
                        variant={
                          selectedUser.role === "admin"
                            ? "default"
                            : "secondary"
                        }
                        className="capitalize text-xs"
                      >
                        <Shield className="h-3 w-3 mr-1" />
                        {selectedUser.role}
                      </Badge>
                      {selectedUser.isBlocked ? (
                        <Badge variant="destructive" className="text-xs gap-1">
                          <UserX className="h-3 w-3" />
                          Blocked
                        </Badge>
                      ) : (
                        <Badge className="bg-green-500/10 text-green-500 border-0 text-xs gap-1">
                          <UserCheck className="h-3 w-3" />
                          Active
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Info Grid */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">Email:</span>
                    <span className="text-foreground font-medium">
                      {selectedUser.email}
                    </span>
                  </div>
                  {selectedUser.phone && (
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-muted-foreground">Phone:</span>
                      <span className="text-foreground font-medium">
                        {selectedUser.phone}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 text-sm">
                    <Hash className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">User ID:</span>
                    <span className="text-foreground font-mono text-xs">
                      {selectedUser._id}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">Joined:</span>
                    <span className="text-foreground">
                      {selectedUser.createdAt
                        ? new Date(selectedUser.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            },
                          )
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground">Verified:</span>
                    {selectedUser.isVerified ? (
                      <Badge className="bg-green-500/10 text-green-500 border-0 text-xs gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs gap-1">
                        <XCircle className="h-3 w-3" />
                        Not verified
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Addresses */}
                {selectedUser.addresses &&
                  selectedUser.addresses.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          Addresses ({selectedUser.addresses.length})
                        </div>
                        <div className="space-y-2">
                          {selectedUser.addresses
                            .slice(0, 3)
                            .map((addr, idx) => (
                              <div
                                key={idx}
                                className="p-2 rounded-lg bg-muted/50 border border-border text-sm"
                              >
                                <div className="font-medium text-foreground">
                                  {addr.street}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {addr.city}, {addr.state} {addr.zipCode},{" "}
                                  {addr.country}
                                </div>
                              </div>
                            ))}
                          {selectedUser.addresses.length > 3 && (
                            <p className="text-xs text-muted-foreground">
                              +{selectedUser.addresses.length - 3} more
                            </p>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                <Separator />

                {/* Actions */}
                <div className="flex gap-2">
                  {selectedUser.role !== "admin" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setBlockConfirm(selectedUser);
                      }}
                    >
                      {selectedUser.isBlocked ? (
                        <>
                          <ShieldCheck className="h-4 w-4 mr-1.5 text-green-500" />
                          Unblock
                        </>
                      ) : (
                        <>
                          <ShieldOff className="h-4 w-4 mr-1.5 text-yellow-500" />
                          Block
                        </>
                      )}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10"
                    onClick={() => setDeleteConfirm(selectedUser)}
                  >
                    <Trash2 className="h-4 w-4 mr-1.5" />
                    Delete
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Block/Unblock Confirmation Dialog */}
      <AlertDialog
        open={!!blockConfirm}
        onOpenChange={(o) => !o && setBlockConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              {blockConfirm?.isBlocked ? (
                <>
                  <ShieldCheck className="h-5 w-5 text-green-500" />
                  Unblock User
                </>
              ) : (
                <>
                  <ShieldOff className="h-5 w-5 text-yellow-500" />
                  Block User
                </>
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {blockConfirm?.isBlocked
                ? `Are you sure you want to unblock ${blockConfirm?.firstName} ${blockConfirm?.lastName}?`
                : `Are you sure you want to block ${blockConfirm?.firstName} ${blockConfirm?.lastName}?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => blockConfirm && block.mutate(blockConfirm._id)}
              disabled={block.isPending}
              className={
                blockConfirm?.isBlocked
                  ? "bg-green-500 text-white hover:bg-green-600"
                  : "bg-yellow-500 text-white hover:bg-yellow-600"
              }
            >
              {block.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              {block.isPending
                ? "Processing..."
                : blockConfirm?.isBlocked
                  ? "Unblock"
                  : "Block"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteConfirm}
        onOpenChange={(o) => !o && setDeleteConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete User
            </AlertDialogTitle>
            <AlertDialogDescription>
              Permanently delete{" "}
              <strong>
                {deleteConfirm?.firstName} {deleteConfirm?.lastName}
              </strong>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm && del.mutate(deleteConfirm._id)}
              disabled={del.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {del.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              {del.isPending ? "Deleting..." : "Delete permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminUsers;
