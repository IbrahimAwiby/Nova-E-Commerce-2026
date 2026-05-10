import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Mail,
  MailOpen,
  Reply,
  Search,
  Trash2,
  Loader2,
  AlertTriangle,
  MessageSquare,
  User,
  Phone,
  Calendar,
  Hash,
  Filter,
  ChevronRight,
  Send,
  Clock,
  CheckCircle2,
  Archive,
  MessageCircle,
  Inbox,
} from "lucide-react";
import { toast } from "sonner";
import type { Contact, Pagination } from "@/types";

const statusConfig: Record<
  string,
  { icon: any; color: string; bg: string; border: string; label: string }
> = {
  unread: {
    icon: Mail,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    label: "Unread",
  },
  read: {
    icon: MailOpen,
    color: "text-muted-foreground",
    bg: "bg-muted/50",
    border: "border-border",
    label: "Read",
  },
  replied: {
    icon: Reply,
    color: "text-green-500",
    bg: "bg-green-500/10",
    border: "border-green-500/30",
    label: "Replied",
  },
  closed: {
    icon: Archive,
    color: "text-muted-foreground",
    bg: "bg-muted/30",
    border: "border-border",
    label: "Closed",
  },
};

const AdminContacts = () => {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Contact | null>(null);
  const [reply, setReply] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<Contact | null>(null);
  const [statusConfirm, setStatusConfirm] = useState<{
    contact: Contact;
    newStatus: string;
  } | null>(null);

  const { data } = useQuery({
    queryKey: ["admin-contacts", page, status, search],
    queryFn: async () => {
      const q = new URLSearchParams({ page: String(page), limit: "15" });
      if (status) q.set("status", status);
      if (search) q.set("search", search);
      return unwrap<{
        contacts: Contact[];
        unreadCount: number;
        pagination: Pagination;
      }>(await api.get(`/contact?${q}`));
    },
  });

  const view = useMutation({
    mutationFn: async (id: string) =>
      unwrap<Contact>(await api.get(`/contact/${id}`)),
    onSuccess: (c) => {
      setSelected(c);
      setReply(c.replyMessage || "");
      qc.invalidateQueries({ queryKey: ["admin-contacts"] });
    },
  });

  const replyMut = useMutation({
    mutationFn: async () =>
      unwrap<Contact>(
        await api.post(`/contact/${selected!._id}/reply`, {
          replyMessage: reply,
        }),
      ),
    onSuccess: (c) => {
      toast.success("Reply saved");
      setSelected(c);
      setReply("");
      qc.invalidateQueries({ queryKey: ["admin-contacts"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error sending reply"),
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, s }: { id: string; s: string }) =>
      unwrap(await api.patch(`/contact/${id}/status`, { status: s })),
    onSuccess: () => {
      toast.success("Status updated");
      setStatusConfirm(null);
      if (selected) {
        setSelected({
          ...selected,
          status: statusConfirm?.newStatus || selected.status,
        });
      }
      qc.invalidateQueries({ queryKey: ["admin-contacts"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error updating status"),
  });

  const del = useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.delete(`/contact/${id}`)),
    onSuccess: () => {
      toast.success("Message deleted");
      setDeleteConfirm(null);
      if (selected?._id === deleteConfirm?._id) setSelected(null);
      qc.invalidateQueries({ queryKey: ["admin-contacts"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error deleting message"),
  });

  const getStatusBadge = (statusKey: string) => {
    const config = statusConfig[statusKey] || statusConfig.unread;
    const Icon = config.icon;
    return (
      <Badge
        className={`${config.bg} ${config.color} border ${config.border} gap-1.5 font-normal capitalize`}
      >
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Contact messages
          </h1>
          <p className="text-muted-foreground text-sm">
            {data?.unreadCount ?? 0} unread of {data?.pagination.total ?? 0}{" "}
            total
          </p>
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search messages..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 w-48 md:w-56 bg-background border-input"
            />
          </div>

          {/* Status Filter */}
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
              <SelectItem value="all">All messages</SelectItem>
              {["unread", "read", "replied", "closed"].map((s) => (
                <SelectItem key={s} value={s} className="capitalize">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Status Overview Cards */}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {["unread", "read", "replied", "closed"].map((s) => {
            const config = statusConfig[s];
            const Icon = config.icon;
            const isActive = status === s;
            // Calculate count for this status
            const count =
              data.contacts?.filter((c) => c.status === s).length || 0;
            return (
              <Card
                key={s}
                className={`p-3 border-border cursor-pointer transition-all hover:shadow-sm ${
                  isActive ? `${config.bg} ${config.border}` : "bg-card"
                }`}
                onClick={() => {
                  setStatus(isActive ? "" : s);
                  setPage(1);
                }}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${config.color}`} />
                  <div>
                    <div className="text-xs text-muted-foreground capitalize">
                      {config.label}
                    </div>
                    <div className="font-semibold text-foreground">
                      {data.unreadCount !== undefined && s === "unread"
                        ? data.unreadCount
                        : count}
                    </div>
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
                <TableHead className="w-[40px]"></TableHead>
                <TableHead>From</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-[60px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.contacts?.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-12 text-muted-foreground"
                  >
                    <Inbox className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    No messages found
                  </TableCell>
                </TableRow>
              )}
              {data?.contacts?.map((c) => {
                const config = statusConfig[c.status] || statusConfig.unread;
                const StatusIcon = config.icon;
                const isSelected = selected?._id === c._id;

                return (
                  <TableRow
                    key={c._id}
                    className={`cursor-pointer transition-colors group ${
                      isSelected ? "bg-accent/50" : "hover:bg-muted/50"
                    } ${c.status === "unread" ? "font-medium" : ""}`}
                    onClick={() => view.mutate(c._id)}
                  >
                    <TableCell>
                      <StatusIcon className={`h-4 w-4 ${config.color}`} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <div>
                          <div className="text-foreground">{c.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {c.email}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] md:max-w-xs">
                      <div className="flex items-center gap-1.5">
                        <MessageCircle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate">{c.subject}</span>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(c.status)}</TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(c.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                      <span className="hidden sm:block text-xs text-muted-foreground mt-0.5">
                        {new Date(c.createdAt).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirm(c);
                          }}
                          title="Delete message"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                        <ChevronRight className="h-4 w-4 text-muted-foreground self-center" />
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

      {/* Message Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-foreground">
                  <MessageSquare className="h-5 w-5 text-muted-foreground" />
                  {selected.subject}
                </DialogTitle>
                <DialogDescription>
                  Message from {selected.name}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Contact Info */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="text-sm">
                    <div className="flex items-center gap-1.5 text-foreground font-medium">
                      <User className="h-4 w-4 text-muted-foreground" />
                      {selected.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-muted-foreground mt-1">
                      <Mail className="h-3.5 w-3.5" />
                      {selected.email}
                    </div>
                    {selected.phone && (
                      <div className="flex items-center gap-1.5 text-muted-foreground mt-0.5">
                        <Phone className="h-3.5 w-3.5" />
                        {selected.phone}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-muted-foreground mt-0.5 text-xs">
                      <Calendar className="h-3 w-3" />
                      {new Date(selected.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(selected.status)}
                    <Select
                      value={selected.status}
                      onValueChange={(v) => {
                        if (v === "closed") {
                          setStatusConfirm({ contact: selected, newStatus: v });
                        } else {
                          updateStatus.mutate({ id: selected._id, s: v });
                        }
                      }}
                    >
                      <SelectTrigger className="w-8 h-8 p-0 border-0 bg-transparent hover:bg-muted cursor-pointer">
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </SelectTrigger>
                      <SelectContent align="end">
                        {["unread", "read", "replied", "closed"].map((s) => (
                          <SelectItem
                            key={s}
                            value={s}
                            className="capitalize"
                            disabled={s === selected.status}
                          >
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Message */}
                <div className="rounded-lg border border-border p-4 bg-muted/20">
                  <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1.5">
                    <MessageCircle className="h-3.5 w-3.5" />
                    Original message
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">
                    {selected.message}
                  </p>
                </div>

                {/* Existing Reply */}
                {selected.replyMessage && (
                  <div className="rounded-lg border border-green-500/30 p-4 bg-green-500/5">
                    <div className="text-xs text-green-500 mb-2 flex items-center gap-1.5">
                      <Reply className="h-3.5 w-3.5" />
                      Your reply
                      {selected.repliedAt && (
                        <span className="text-muted-foreground">
                          · {new Date(selected.repliedAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">
                      {selected.replyMessage}
                    </p>
                  </div>
                )}

                {/* Reply Form */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-1.5 text-foreground font-medium">
                    <Send className="h-4 w-4" />
                    {selected.replyMessage ? "Edit reply" : "Write a reply"}
                  </Label>
                  <Textarea
                    rows={5}
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Type your reply here..."
                    className="bg-background border-input resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2 justify-between pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (selected) setDeleteConfirm(selected);
                    }}
                    className="border-destructive/30 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4 mr-1.5" />
                    Delete message
                  </Button>
                  <Button
                    onClick={() => replyMut.mutate()}
                    disabled={!reply.trim() || replyMut.isPending}
                    className="gap-2"
                  >
                    {replyMut.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    {replyMut.isPending ? "Sending..." : "Send reply"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteConfirm}
        onOpenChange={(o) => !o && setDeleteConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Message
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this message from{" "}
              <strong>{deleteConfirm?.name}</strong>? This action cannot be
              undone.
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
              {del.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Status Change Confirmation */}
      <AlertDialog
        open={!!statusConfirm}
        onOpenChange={(o) => !o && setStatusConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Archive className="h-5 w-5 text-muted-foreground" />
              Close Message
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to close this conversation with{" "}
              <strong>{statusConfirm?.contact.name}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                statusConfirm &&
                updateStatus.mutate({
                  id: statusConfirm.contact._id,
                  s: statusConfirm.newStatus,
                })
              }
              disabled={updateStatus.isPending}
            >
              {updateStatus.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              Close message
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminContacts;
