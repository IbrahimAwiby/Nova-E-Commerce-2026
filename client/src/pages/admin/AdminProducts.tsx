import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  Package,
  DollarSign,
  Star,
  Upload,
  Eye,
  Tag,
  ListChecks,
  Calendar,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { imgUrl } from "@/lib/image";
import type { Category, Pagination, Product } from "@/types";

const empty = {
  name: "",
  description: "",
  price: "",
  discountPrice: "",
  stockQuantity: "",
  category: "",
  brand: "",
  isFeatured: false,
  isActive: true,
};

const MAX_IMAGES = 5;

const AdminProducts = () => {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<any>(empty);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<Product | null>(null);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);

  const { data } = useQuery({
    queryKey: ["admin-products", page, search],
    queryFn: async () => {
      const q = new URLSearchParams({ page: String(page), limit: "15" });
      if (search) q.set("search", search);
      return unwrap<{ products: Product[]; pagination: Pagination }>(
        await api.get(`/products?${q}`),
      );
    },
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => unwrap<Category[]>(await api.get("/categories")),
  });

  const reset = () => {
    setForm(empty);
    setFiles([]);
    setPreviews([]);
    setEditing(null);
    setOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    const currentCount = editing?.images?.length || 0;
    const totalAfterUpload = currentCount + files.length + selectedFiles.length;

    if (totalAfterUpload > MAX_IMAGES) {
      toast.error(
        `Maximum ${MAX_IMAGES} images allowed. You already have ${currentCount} and ${files.length} pending.`,
      );
      e.target.value = "";
      return;
    }

    const newFiles = Array.from(selectedFiles);
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file));

    setFiles((prev) => [...prev, ...newFiles]);
    setPreviews((prev) => [...prev, ...newPreviews]);
    e.target.value = "";
  };

  const removePendingFile = (index: number) => {
    URL.revokeObjectURL(previews[index]);
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (productId: string) => {
    if (!files || files.length === 0) return;
    const fd = new FormData();
    files.forEach((f) => fd.append("images", f));
    await api.post(`/products/${productId}/images`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  };

  const submit = useMutation({
    mutationFn: async () => {
      const payload: any = {
        name: form.name,
        description: form.description,
        price: +form.price,
        stockQuantity: +form.stockQuantity,
        category: form.category,
        brand: form.brand,
        isFeatured: !!form.isFeatured,
        isActive: !!form.isActive,
      };
      if (form.discountPrice) payload.discountPrice = +form.discountPrice;

      if (editing) {
        const updatedProduct = unwrap(
          await api.put(`/products/${editing._id}`, payload),
        );
        if (files.length > 0) {
          await uploadImages(editing._id);
        }
        return updatedProduct;
      } else {
        const newProduct = unwrap<Product>(
          await api.post("/products", payload),
        );
        if (newProduct?._id && files.length > 0) {
          await uploadImages(newProduct._id);
        }
        return newProduct;
      }
    },
    onSuccess: () => {
      toast.success(editing ? "Product updated" : "Product created");
      reset();
      qc.invalidateQueries({ queryKey: ["admin-products"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error saving product"),
  });

  const del = useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.delete(`/products/${id}`)),
    onSuccess: () => {
      toast.success("Product deleted permanently");
      setDeleteConfirm(null);
      setViewProduct(null);
      qc.invalidateQueries({ queryKey: ["admin-products"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error deleting product"),
  });

  const delImg = useMutation({
    mutationFn: async ({ pid, iid }: { pid: string; iid: string }) => {
      return unwrap(await api.delete(`/products/${pid}/images/${iid}`));
    },
    onSuccess: () => {
      toast.success("Image removed");
      qc.invalidateQueries({ queryKey: ["admin-products"] });
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Error removing image"),
  });

  const startEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice || "",
      stockQuantity: p.stockQuantity,
      category:
        typeof p.category === "object" && p.category
          ? p.category._id
          : p.category || "",
      brand: p.brand || "",
      isFeatured: !!p.isFeatured,
      isActive: p.isActive !== false,
    });
    setFiles([]);
    setPreviews([]);
    setOpen(true);
  };

  const startCreate = () => {
    setEditing(null);
    setForm(empty);
    setFiles([]);
    setPreviews([]);
    setOpen(true);
  };

  const currentImageCount = (editing?.images?.length || 0) + files.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Products
          </h1>
          <p className="text-muted-foreground text-sm">
            {data?.pagination.total ?? 0} products
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 w-48 md:w-64 bg-background"
            />
          </div>
          <Button onClick={startCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New product</span>
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-border">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.products?.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-12 text-muted-foreground"
                  >
                    <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    No products found
                  </TableCell>
                </TableRow>
              )}
              {data?.products?.map((p) => (
                <TableRow
                  key={p._id}
                  className="group cursor-pointer hover:bg-muted/50"
                  onClick={() => setViewProduct(p)}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={imgUrl(p.images?.[0])}
                        alt={p.name}
                        className="h-10 w-10 rounded-lg object-cover bg-muted border border-border"
                      />
                      <div className="min-w-0">
                        <div className="font-medium text-foreground truncate max-w-[200px]">
                          {p.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {p.images?.length || 0} image(s)
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {typeof p.category === "object" && p.category ? (
                      <Badge variant="secondary" className="font-normal">
                        {p.category.name}
                      </Badge>
                    ) : (
                      <span className="text-destructive text-xs">None</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-3 w-3 text-muted-foreground" />
                      <span className="font-medium">{p.price.toFixed(2)}</span>
                    </div>
                    {p.discountPrice && (
                      <span className="text-xs text-green-500">
                        ${p.discountPrice.toFixed(2)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`font-medium ${
                        p.stockQuantity === 0
                          ? "text-destructive"
                          : p.stockQuantity < 10
                            ? "text-yellow-500"
                            : "text-foreground"
                      }`}
                    >
                      {p.stockQuantity}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                      <span className="text-sm text-muted-foreground">
                        {p.ratings || 0} ({p.numReviews || 0})
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {p.isFeatured && (
                        <Badge className="bg-yellow-500/10 text-yellow-500 border-0 w-fit text-xs">
                          Featured
                        </Badge>
                      )}
                      {!p.isActive && (
                        <Badge variant="secondary" className="w-fit text-xs">
                          Inactive
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => startEdit(p)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => setDeleteConfirm(p)}
                      >
                        <Trash2 className="h-4 w-4" />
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

      {/* Create/Edit Dialog */}
      <Dialog
        open={open}
        onOpenChange={(o) => {
          if (!o) reset();
          else setOpen(o);
        }}
      >
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit product" : "Create product"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Update product details"
                : "Add a new product to your store"}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit.mutate();
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Product name"
              />
            </div>
            <div className="space-y-2">
              <Label>Description *</Label>
              <Textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Product description"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Price *</Label>
                <Input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Discount</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.discountPrice}
                  onChange={(e) =>
                    setForm({ ...form, discountPrice: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Stock *</Label>
                <Input
                  required
                  type="number"
                  min="0"
                  value={form.stockQuantity}
                  onChange={(e) =>
                    setForm({ ...form, stockQuantity: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Brand</Label>
                <Input
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="Brand name"
                />
              </div>
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((c) => (
                      <SelectItem key={c._id} value={c._id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <Switch
                  checked={form.isFeatured}
                  onCheckedChange={(v) => setForm({ ...form, isFeatured: v })}
                />
                <span className="text-sm">Featured</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(v) => setForm({ ...form, isActive: v })}
                />
                <span className="text-sm">Active</span>
              </label>
            </div>

            {/* Images Section */}
            <div className="space-y-3">
              <Label className="flex items-center gap-1">
                <ImagePlus className="h-4 w-4" />
                Images ({currentImageCount}/{MAX_IMAGES} max)
              </Label>

              {(editing?.images?.length > 0 || previews.length > 0) && (
                <div className="grid grid-cols-5 gap-2">
                  {editing?.images?.map((im: any, idx: number) => {
                    const url = typeof im === "string" ? im : im?.url;
                    const publicId =
                      typeof im === "object" ? im?.public_id : null;
                    return (
                      <div
                        key={publicId || `existing-${idx}`}
                        className="relative aspect-square rounded-lg border border-border overflow-hidden bg-muted group"
                      >
                        <img
                          src={url || "/placeholder.svg"}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        {publicId && (
                          <button
                            type="button"
                            onClick={() =>
                              delImg.mutate({ pid: editing._id, iid: publicId })
                            }
                            className="absolute top-1 right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {previews.map((preview, idx) => (
                    <div
                      key={`pending-${idx}`}
                      className="relative aspect-square rounded-lg border-2 border-dashed border-primary/50 overflow-hidden bg-muted group"
                    >
                      <img
                        src={preview}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePendingFile(idx)}
                        className="absolute top-1 right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-primary/80 text-primary-foreground text-[10px] text-center py-0.5">
                        New
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {currentImageCount < MAX_IMAGES && (
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer flex-1">
                    <div className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-border rounded-lg hover:border-primary/50 hover:bg-accent/50 transition-colors">
                      <Upload className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Click to upload images ({MAX_IMAGES - currentImageCount}{" "}
                        remaining)
                      </span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
              {currentImageCount >= MAX_IMAGES && (
                <p className="text-xs text-yellow-500">
                  Maximum images reached.
                </p>
              )}
            </div>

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
                ) : null}
                {submit.isPending
                  ? "Saving..."
                  : editing
                    ? "Update product"
                    : "Create product"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ========== PRODUCT DETAIL POPUP ========== */}
      <Dialog
        open={!!viewProduct}
        onOpenChange={(o) => !o && setViewProduct(null)}
      >
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          {viewProduct && (
            <>
              <DialogHeader>
                <DialogTitle className="text-foreground flex items-center gap-2">
                  <Package className="h-5 w-5 text-muted-foreground" />
                  Product Details
                </DialogTitle>
                <DialogDescription>
                  Complete information about this product
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Images */}
                {viewProduct.images && viewProduct.images.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-foreground mb-2 flex items-center gap-1.5">
                      <ImagePlus className="h-4 w-4 text-muted-foreground" />
                      Images ({viewProduct.images.length})
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {viewProduct.images.map((im: any, idx: number) => {
                        const url = typeof im === "string" ? im : im?.url;
                        return (
                          <div
                            key={idx}
                            className="aspect-square rounded-lg overflow-hidden bg-muted border border-border"
                          >
                            <img
                              src={url || "/placeholder.svg"}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                <Separator />

                {/* Name & Brand */}
                <div>
                  <h3 className="text-lg font-bold text-foreground">
                    {viewProduct.name}
                  </h3>
                  {viewProduct.brand && (
                    <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                      <Tag className="h-3.5 w-3.5" />
                      Brand:{" "}
                      <span className="font-medium text-foreground">
                        {viewProduct.brand}
                      </span>
                    </p>
                  )}
                </div>
                <Separator />

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Price</p>
                    <p className="text-lg font-bold text-foreground">
                      ${viewProduct.price.toFixed(2)}
                    </p>
                    {viewProduct.discountPrice && (
                      <p className="text-sm text-green-500">
                        Discount: ${viewProduct.discountPrice.toFixed(2)}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Stock</p>
                    <p
                      className={`text-lg font-bold ${viewProduct.stockQuantity === 0 ? "text-destructive" : viewProduct.stockQuantity < 10 ? "text-yellow-500" : "text-foreground"}`}
                    >
                      {viewProduct.stockQuantity}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Category</p>
                    <p className="text-sm font-medium text-foreground">
                      {typeof viewProduct.category === "object" &&
                      viewProduct.category
                        ? viewProduct.category.name
                        : "N/A"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Rating</p>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                      <span className="font-medium text-foreground">
                        {viewProduct.ratings || 0}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({viewProduct.numReviews || 0})
                      </span>
                    </div>
                  </div>
                </div>
                <Separator />

                {/* Status Badges */}
                <div className="flex flex-wrap gap-2">
                  {viewProduct.isFeatured && (
                    <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/30 gap-1">
                      <Star className="h-3 w-3" />
                      Featured
                    </Badge>
                  )}
                  {viewProduct.isActive ? (
                    <Badge className="bg-green-500/10 text-green-500 border-green-500/30 gap-1">
                      Active
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="gap-1">
                      Inactive
                    </Badge>
                  )}
                  {viewProduct.stockQuantity === 0 && (
                    <Badge variant="destructive" className="gap-1">
                      Out of stock
                    </Badge>
                  )}
                </div>

                {/* Description */}
                {viewProduct.description && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm font-medium text-foreground mb-1">
                        Description
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {viewProduct.description}
                      </p>
                    </div>
                  </>
                )}

                {/* Created By & Date */}
                <Separator />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(viewProduct.createdAt).toLocaleDateString(
                      "en-US",
                      { year: "numeric", month: "long", day: "numeric" },
                    )}
                  </div>
                  {typeof viewProduct.createdBy === "object" &&
                    viewProduct.createdBy && (
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5" />
                        {viewProduct.createdBy.firstName}{" "}
                        {viewProduct.createdBy.lastName}
                      </div>
                    )}
                </div>
                <div className="text-xs text-muted-foreground font-mono">
                  ID: {viewProduct._id}
                </div>
                <Separator />

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setViewProduct(null);
                      startEdit(viewProduct);
                    }}
                  >
                    <Pencil className="h-4 w-4 mr-1.5" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10"
                    onClick={() => {
                      setViewProduct(null);
                      setDeleteConfirm(viewProduct);
                    }}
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

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteConfirm}
        onOpenChange={(o) => !o && setDeleteConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Product Permanently
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete{" "}
              <strong>{deleteConfirm?.name}</strong> and all related data.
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

export default AdminProducts;
