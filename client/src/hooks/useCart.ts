import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import type { Cart } from "@/types";
import { toast } from "sonner";

// Get cart
export const useCart = () => {
  return useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      try {
        return unwrap<Cart>(await api.get("/cart"));
      } catch (error) {
        // Return empty cart on error
        return { items: [], totalAmount: 0, totalItems: 0 } as Cart;
      }
    },
    staleTime: 0,
    refetchOnMount: true,
  });
};

// Add to cart
export const useAddToCart = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      quantity = 1,
    }: {
      productId: string;
      quantity?: number;
    }) => unwrap<Cart>(await api.post("/cart/add", { productId, quantity })),
    onSuccess: (data) => {
      // Update cache immediately
      qc.setQueryData(["cart"], data);
      toast.success("Added to cart");
    },
    onError: (e: any) => {
      toast.error(e.response?.data?.message || "Error adding to cart");
    },
  });
};

// Update cart item quantity
export const useUpdateCartItem = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      quantity,
    }: {
      productId: string;
      quantity: number;
    }) =>
      unwrap<Cart>(await api.put(`/cart/update/${productId}`, { quantity })),
    onSuccess: (data) => {
      // Update cache immediately with response data
      qc.setQueryData(["cart"], data);
    },
    onError: (e: any) => {
      toast.error(e.response?.data?.message || "Error updating cart");
    },
  });
};

// Remove item from cart
export const useRemoveCartItem = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      const response = await api.delete(`/cart/remove/${productId}`);
      return unwrap<Cart>(response);
    },
    onSuccess: (data) => {
      // Update cache immediately with the response data
      qc.setQueryData(["cart"], data);
    },
    onError: (e: any) => {
      toast.error(e.response?.data?.message || "Error removing item");
    },
  });
};

// Clear entire cart
export const useClearCart = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.delete("/cart/clear");
      return unwrap(response);
    },
    onSuccess: () => {
      // Reset cart to empty
      qc.setQueryData(["cart"], { items: [], totalAmount: 0, totalItems: 0 });
      toast.success("Cart cleared");
    },
    onError: (e: any) => {
      toast.error(e.response?.data?.message || "Error clearing cart");
    },
  });
};
