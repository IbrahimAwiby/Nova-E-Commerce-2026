import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  FolderTree,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  Loader2,
  AlertTriangle,
  Hash,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { imgUrl } from "@/lib/image";
import type { Category } from "@/types";

const empty = { name: "", description: "" };

const AdminCategories = () => {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Category | null>(null);

  const { data } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => unwrap<Category[]>(await api.get("/categories")),
  });

  const reset = () => {
    setForm(empty);
    setFile(null);
    setPreview(null);
    setEditing(null);
    setOpen(false);
  };

  // Handle file selection with preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;

    // Revoke old preview URL
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    } else {
      setFile(null);
      setPreview(null);
    }
  };

  // Remove selected file
  const removeFile = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setFile(null);
    setPreview(null);
  };

  const uploadImage = async (id: string) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("image", file);
    await api.post(`/categories/${id}/image`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  };

  const submit = useMutation({
    mutationFn: async () => {
      let cat: any;
      if (editing) {
        cat = unwrap(await api.put(`/categories/${editing._id}`, form));
        if (file) await uploadImage(editing._id);
      } else {
        cat = unwrap<Category>(await api.post("/categories", form));
        if (cat?._id && file) await uploadImage(cat._id);
      }
      return cat;
    },
    onSuccess: () => {
      toast.success(editing ? "Category updated" : "Category created");
      reset();
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error saving category"),
  });

  const del = useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.delete(`/categories/${id}`)),
    onSuccess: () => {
      toast.success("Category deleted");
      setDeleteConfirm(null);
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error deleting category"),
  });

  const delImg = useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.delete(`/categories/${id}/image`)),
    onSuccess: () => {
      toast.success("Image removed");
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error removing image"),
  });

  const startEdit = (c: Category) => {
    setEditing(c);
    setForm({ name: c.name, description: c.description || "" });
    setFile(null);
    setPreview(null);
    setOpen(true);
  };

  const startCreate = () => {
    setEditing(null);
    setForm(empty);
    setFile(null);
    setPreview(null);
    setOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Categories
          </h1>
          <p className="text-muted-foreground text-sm">
            {data?.length ?? 0} categories
          </p>
        </div>
        <Button onClick={startCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New category</span>
        </Button>
      </div>

      {/* Categories Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data?.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <FolderTree className="h-12 w-12 mx-auto mb-3 opacity-30" />
            No categories yet
          </div>
        )}
        {data?.map((c) => {
          const url = imgUrl(c.image as any);
          const hasImg = url !== "/placeholder.svg";
          return (
            <Card
              key={c._id}
              className="overflow-hidden border-border hover:border-primary/30 transition-colors group"
            >
              {/* Image */}
              <div className="aspect-video bg-muted relative">
                {hasImg ? (
                  <img
                    src={url}
                    alt={c.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                    <FolderTree className="h-12 w-12 text-primary/30" />
                  </div>
                )}
                {hasImg && (
                  <Button
                    size="icon"
                    variant="destructive"
                    className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => delImg.mutate(c._id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>

              {/* Content */}
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-foreground truncate">
                      {c.name}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <Hash className="h-3 w-3" />
                      <span className="truncate">{c.slug}</span>
                    </div>
                    {c.description && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                        {c.description}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 shrink-0 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => startEdit(c)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteConfirm(c)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog
        open={open}
        onOpenChange={(o) => {
          if (!o) reset();
          else setOpen(o);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit category" : "Create category"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Update category details"
                : "Add a new product category"}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit.mutate();
            }}
            className="space-y-4"
          >
            {/* Name */}
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Category name"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Optional description"
                rows={3}
              />
            </div>

            {/* Image Upload with Preview */}
            <div className="space-y-3 mb-3">
              <Label className="flex items-center gap-1">
                <ImagePlus className="h-4 w-4" /> Image
              </Label>

              {/* Preview */}
              {preview && (
                <div className="relative h-32 rounded-lg overflow-hidden border border-border bg-muted">
                  <img
                    src={preview}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeFile}
                    className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center hover:bg-destructive/90 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-primary/80 text-primary-foreground text-[10px] text-center py-0.5">
                    New image
                  </div>
                </div>
              )}

              {/* Upload / Change button */}
              {!preview ? (
                <label className="cursor-pointer">
                  <div className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-border rounded-lg hover:border-primary/50 hover:bg-accent/50 transition-colors mt-3">
                    <Upload className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Click to upload an image
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <label className="cursor-pointer">
                  <div className="flex items-center justify-center gap-1.5 p-2 border border-dashed border-border rounded-lg hover:border-primary/50 hover:bg-accent/50 transition-colors text-xs text-muted-foreground mt-3">
                    <Upload className="h-3 w-3" />
                    Change image
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={reset}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={submit.isPending}
              >
                {submit.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : editing ? (
                  <Pencil className="h-4 w-4 mr-2" />
                ) : (
                  <Plus className="h-4 w-4 mr-2" />
                )}
                {submit.isPending ? "Saving..." : editing ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteConfirm}
        onOpenChange={(o) => !o && setDeleteConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Category
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteConfirm?.name}</strong>? Products using this
              category will need to be reassigned first.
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
    </div>
  );
};

export default AdminCategories;
