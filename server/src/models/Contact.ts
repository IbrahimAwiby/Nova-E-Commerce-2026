import mongoose, { Document } from "mongoose";

export type ContactStatus = "unread" | "read" | "replied" | "closed";

export interface IContact extends Document {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: ContactStatus;
  user?: mongoose.Types.ObjectId;
  repliedBy?: mongoose.Types.ObjectId;
  replyMessage?: string;
  repliedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const contactSchema = new mongoose.Schema<IContact>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
      maxlength: 200,
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      maxlength: 5000,
    },
    status: {
      type: String,
      enum: ["unread", "read", "replied", "closed"],
      default: "unread",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    repliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    replyMessage: {
      type: String,
      maxlength: 5000,
    },
    repliedAt: Date,
  },
  {
    timestamps: true,
  },
);

// Indexes for better query performance
contactSchema.index({ status: 1 });
contactSchema.index({ createdAt: -1 });

export default mongoose.model<IContact>("Contact", contactSchema);
