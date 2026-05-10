import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import { loadStripe, Stripe, StripeElements } from "@stripe/stripe-js";
import { toast } from "sonner";

// Initialize Stripe
const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "pk_test_placeholder",
);

export const usePayment = () => {
  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [elements, setElements] = useState<StripeElements | null>(null);

  // Initialize Stripe
  const initStripe = async () => {
    const stripeInstance = await stripePromise;
    setStripe(stripeInstance);
    return stripeInstance;
  };

  // Create payment intent
  const createPaymentIntent = useMutation({
    mutationFn: async (orderId: string) => {
      return unwrap<{ clientSecret: string; paymentIntentId: string }>(
        await api.post("/payments/create-intent", { orderId }),
      );
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Payment failed"),
  });

  // Confirm card payment
  const confirmCardPayment = async (
    stripeInstance: Stripe,
    elementsInstance: StripeElements,
    clientSecret: string,
  ) => {
    const { error, paymentIntent } = await stripeInstance.confirmPayment({
      elements: elementsInstance,
      clientSecret,
      confirmParams: {
        return_url: `${window.location.origin}/orders`,
      },
      redirect: "if_required",
    });

    if (error) {
      toast.error(error.message || "Payment failed");
      return null;
    }

    return paymentIntent;
  };

  // Confirm payment with backend
  const confirmPayment = useMutation({
    mutationFn: async ({
      orderId,
      paymentIntentId,
    }: {
      orderId: string;
      paymentIntentId: string;
    }) => {
      return unwrap(
        await api.post("/payments/confirm", { orderId, paymentIntentId }),
      );
    },
    onSuccess: () => {
      toast.success("Payment successful!");
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Confirmation failed"),
  });

  return {
    stripe,
    elements,
    setElements,
    initStripe,
    createPaymentIntent,
    confirmCardPayment,
    confirmPayment,
    stripePromise,
  };
};
