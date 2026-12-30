export type Variant = { size: string; price: number; oldPrice?: number | null };

export type Product = {
  id: number;
  slug: string;
  name: string;
  urduName: string;
  category: string;
  concerns: string[];
  size: string;
  price: number;
  oldPrice: number | null;
  variants: Variant[];
  short: string;
  description: string;
  benefits: string[];
  howToUse: string;
  ingredients: string;
  precautions: string;
  images: string[];
  badge: string | null;
  rating: number;
  reviews: number;
  stock: number;
  featured: boolean;
  soon: boolean; // shown in the shop, can't be ordered yet
  active: boolean;
  createdAt: string;
};

export type OrderItem = {
  slug: string;
  name: string;
  size: string;
  price: number;
  qty: number;
  image: string;
};

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["none", "awaiting", "submitted", "verified", "rejected"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type Order = {
  id: number;
  orderNo: string;
  name: string;
  phone: string;
  email: string | null;
  city: string;
  area: string;
  address: string;
  landmark: string | null;
  payment: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  notes: string | null;
  courier: string | null;
  trackingNo: string | null;
  createdAt: string;
  updatedAt: string;
  customerId: number | null;
  firstName: string;
  lastName: string;
  discount: number;
  pointsEarned: number;
  pointsRedeemed: number;
  pointsStatus: "none" | "unclaimed" | "claimed" | "forfeited";
  paymentStatus: PaymentStatus;
  paymentProof: string | null; // file name of the customer's payment screenshot (admin-only)
};

export type Consultation = {
  id: number;
  name: string;
  phone: string;
  age: string | null;
  gender: string | null;
  city: string | null;
  concern: string;
  description: string | null;
  contactMethod: string;
  preferredTime: string | null;
  status: string;
  createdAt: string;
};

export type CartLine = {
  slug: string;
  name: string;
  size: string;
  vi?: number; // size option number, so the order is right in any language
  price: number;
  image: string;
  qty: number;
};
