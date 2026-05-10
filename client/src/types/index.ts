export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "user" | "admin";
  isVerified?: boolean;
  isBlocked?: boolean;
  avatar?: string;
  phone?: string;
  addresses?: Address[];
  createdAt?: string;
}

export interface Address {
  _id?: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  isDefault?: boolean;
}

export interface ImageRef {
  public_id?: string;
  url: string;
  alt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: ImageRef | string | null;
  isActive?: boolean;
  parent?: Category | null;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  stockQuantity: number;
  category: Category | string;
  brand?: string;
  images: ImageRef[];
  ratings?: number;
  numReviews?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  specifications?: Record<string, string>;
  tags?: string[];
}

export interface CartItem {
  product: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  stockQuantity?: number;
}

export interface Cart {
  _id?: string;
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
  couponCode?: string | null;
  discountAmount?: number;
}

export interface Order {
  _id: string;
  user: string | User;
  items: CartItem[];
  shippingAddress: Address;
  paymentMethod: "cash" | "card";
  totalAmount: number;
  taxPrice?: number;
  shippingPrice?: number;
  orderStatus: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  isPaid: boolean;
  paidAt?: string;
  deliveredAt?: string;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasMore?: boolean;
}

export type ContactStatus = "unread" | "read" | "replied" | "closed";

export interface Contact {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: ContactStatus;
  user?: User | string;
  repliedBy?: User | string;
  replyMessage?: string;
  repliedAt?: string;
  createdAt: string;
}
