import { Request, Response } from "express";
import Stripe from "stripe";
import Order from "../models/Order";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/ApiResponse";
import { AppError } from "../middlewares/errorHandler";
import { config } from "../config/config";

// Initialize Stripe - keep the API version that matches your types
const stripe = new Stripe(config.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16" as any,
});

// @desc    Create payment intent
// @route   POST /api/v1/payments/create-intent
// @access  Private
export const createPaymentIntent = asyncHandler(
  async (req: Request, res: Response) => {
    const { orderId } = req.body;

    console.log("Creating payment intent for order:", orderId);

    const order = await Order.findById(orderId);

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    if (order.user.toString() !== req.user._id.toString()) {
      throw new AppError("Not authorized", 403);
    }

    if (order.isPaid) {
      throw new AppError("Order already paid", 400);
    }

    try {
      // Create payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(order.totalAmount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          orderId: order._id.toString(),
          userId: req.user._id.toString(),
        },
        description: `Order #${order._id.toString().slice(-8)}`,
      });

      console.log("Payment intent created:", paymentIntent.id);

      res.json(
        ApiResponse.success(
          {
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id,
          },
          "Payment intent created",
        ),
      );
    } catch (stripeError: any) {
      console.error("Stripe error:", stripeError);
      throw new AppError(
        stripeError.message || "Payment processing failed",
        400,
      );
    }
  },
);

// @desc    Confirm payment
// @route   POST /api/v1/payments/confirm
// @access  Private
export const confirmPayment = asyncHandler(
  async (req: Request, res: Response) => {
    const { orderId, paymentIntentId } = req.body;

    console.log("Confirming payment:", { orderId, paymentIntentId });

    const order = await Order.findById(orderId);

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    try {
      // Verify payment with Stripe
      const paymentIntent =
        await stripe.paymentIntents.retrieve(paymentIntentId);

      console.log("Payment intent status:", paymentIntent.status);

      if (paymentIntent.status === "succeeded") {
        order.isPaid = true;
        order.paidAt = new Date();
        order.paymentResult = {
          id: paymentIntent.id,
          status: paymentIntent.status,
          update_time: new Date().toISOString(),
          email_address: paymentIntent.receipt_email || "",
        };
        order.orderStatus = "processing";

        await order.save();

        res.json(ApiResponse.success(order, "Payment confirmed"));
      } else {
        throw new AppError(
          `Payment not completed. Status: ${paymentIntent.status}`,
          400,
        );
      }
    } catch (stripeError: any) {
      console.error("Stripe confirmation error:", stripeError);
      throw new AppError(
        stripeError.message || "Payment confirmation failed",
        400,
      );
    }
  },
);

// @desc    Stripe webhook
// @route   POST /api/v1/payments/webhook
// @access  Public
export const handleWebhook = asyncHandler(
  async (req: Request, res: Response) => {
    const signature = req.headers["stripe-signature"] as string;

    if (!signature) {
      console.log("Webhook: Missing stripe-signature header");
      // For testing without webhook secret
      res.json({ received: true });
      return;
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        config.STRIPE_WEBHOOK_SECRET || "whsec_test",
      );
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      throw new AppError(`Webhook Error: ${err.message}`, 400);
    }

    console.log("Webhook event received:", event.type);

    // Handle the event
    switch (event.type) {
      case "payment_intent.succeeded":
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log("PaymentIntent succeeded:", paymentIntent.id);

        await Order.findByIdAndUpdate(paymentIntent.metadata.orderId, {
          isPaid: true,
          paidAt: new Date(),
          orderStatus: "processing",
          paymentResult: {
            id: paymentIntent.id,
            status: paymentIntent.status,
            update_time: new Date().toISOString(),
            email_address: paymentIntent.receipt_email || "",
          },
        });
        break;

      case "payment_intent.payment_failed":
        const failedPayment = event.data.object as Stripe.PaymentIntent;
        console.log("PaymentIntent failed:", failedPayment.id);

        await Order.findByIdAndUpdate(failedPayment.metadata.orderId, {
          paymentResult: {
            id: failedPayment.id,
            status: failedPayment.status,
            update_time: new Date().toISOString(),
            email_address: failedPayment.receipt_email || "",
          },
        });
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  },
);
