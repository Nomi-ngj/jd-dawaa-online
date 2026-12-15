import { z } from "zod";

const phone = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s-]/g, ""))
  .refine((s) => /^(\+?92|0)?3\d{9}$/.test(s), "Please enter a valid Pakistani mobile number");

const str = (min: number, max: number, msg?: string) => z.string().trim().min(min, msg).max(max);
const opt = (max: number) => z.string().trim().max(max).optional().nullable().transform((v) => (v ? v : null));

export const orderSchema = z.object({
  name: str(2, 80, "Please enter your name"),
  phone,
  email: z.union([z.literal(""), z.email()]).optional().nullable().transform((v) => v || null),
  city: str(2, 60, "Please select your city"),
  area: z.string().trim().max(80).optional().default(""),
  address: str(8, 300, "Please enter your full address"),
  landmark: opt(120),
  notes: opt(500),
  payment: z.enum(["cod", "jazzcash", "easypaisa", "bank"]),
  items: z
    .array(z.object({ slug: z.string().min(1).max(80), size: z.string().max(40).optional(), qty: z.number().int().min(1).max(20) }))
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
