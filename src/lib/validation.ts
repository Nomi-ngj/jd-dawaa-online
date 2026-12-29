import { z } from "zod";

const phone = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s-]/g, ""))
  .refine((s) => /^(\+?92|0)?3\d{9}$/.test(s), "Please enter a valid Pakistani mobile number");

const str = (min: number, max: number, msg?: string) => z.string().trim().min(min, msg).max(max);
const opt = (max: number) => z.string().trim().max(max).optional().nullable().transform((v) => (v ? v : null));

export const orderSchema = z.object({
  firstName: str(1, 40, "Please enter your first name"),
  lastName: z.string().trim().max(40).optional().default(""),
  redeemPoints: z.number().int().min(0).max(10_000_000).optional().default(0),
  key: z.string().regex(/^[A-Za-z0-9-]{8,64}$/).optional(),
  proofId: z.string().regex(/^[a-z0-9]{24}\.(jpg|png|webp|avif)$/).optional(), // payment screenshot from /api/payment-proof
  phone,
  email: z.union([z.literal(""), z.email()]).optional().nullable().transform((v) => v || null),
  offers: z.boolean().optional().default(false), // ticked "send me offers by email"
  city: str(2, 60, "Please select your city"),
  area: z.string().trim().max(80).optional().default(""),
  address: str(8, 300, "Please enter your full address"),
  landmark: opt(120),
  notes: opt(500),
  payment: z.string().regex(/^[a-z0-9-]{2,30}$/), // must also be switched on in Admin → Settings, see createOrder
  items: z
    .array(z.object({ slug: z.string().min(1).max(80), size: z.string().max(60).optional(), vi: z.number().int().min(0).max(20).optional(), qty: z.number().int().min(1).max(20) }))
    .min(1, "Your cart is empty")
    .max(30),
});

export const consultSchema = z.object({
  name: str(2, 80, "Please enter your name"),
  phone,
  age: opt(3),
  gender: opt(20),
  city: opt(60),
  concern: str(2, 80, "Please select a concern"),
  description: opt(1500),
  contactMethod: z.string().trim().max(20).default("WhatsApp"),
  preferredTime: opt(40),
});

export const messageSchema = z.object({
  name: str(1, 80, "Please enter your name"),
  phone: z.string().trim().max(20).optional(),
  email: z.string().trim().max(120).optional(),
  message: str(1, 2000, "Please enter a message"),
  kind: z.enum(["contact", "newsletter"]).default("contact"),
});

export function firstError(e: z.ZodError) {
  return e.issues[0]?.message ?? "Invalid input";
}

export const password = z.string().min(8, "Password must be at least 8 characters").max(100);
export const emailField = z.email("Please enter a valid email").transform((e) => e.trim().toLowerCase());

export const offersSchema = z.object({ email: emailField, lang: z.string().regex(/^[a-z]{2,8}(-[A-Za-z0-9]{2,8})?$/).optional() });

export const registerSchema = z.object({
  firstName: str(1, 40, "Please enter your first name"),
  lastName: z.string().trim().max(40).optional().default(""),
  email: emailField,
  phone: z.string().trim().max(20).optional().default(""),
  password,
});

export const claimSchema = z.object({
  orderNo: z.string().trim().min(3).max(20),
  firstName: str(1, 40, "Please enter your first name"),
  lastName: z.string().trim().max(40).optional().default(""),
  email: emailField,
  password,
});

export const verifySchema = z.object({
  email: emailField,
  purpose: z.enum(["register", "claim", "reset"]),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
  newPassword: password.optional(),
});
