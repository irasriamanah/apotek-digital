import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(3),
});

export const registerSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email(),
  password: z.string().min(3),
});

export const medicineSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  cost_price: z.coerce.number().min(0).default(0),
  price: z.coerce.number().min(0).default(0),      
  stock: z.coerce.number().int().min(0).default(0),
  expired_date: z.string().min(1), 
});

export const supplierSchema = z.object({
  name: z.string().min(1),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const purchaseSchema = z.object({
  supplier_id: z.coerce.number().int().positive(),
  items: z.array(
    z.object({
      medicine_id: z.coerce.number().int().positive(),
      qty: z.coerce.number().int().positive(),
      price: z.coerce.number().min(0), 
    })
  ).min(1),
});

export const saleSchema = z.object({
  items: z.array(
    z.object({
      medicine_id: z.coerce.number().int().positive(),
      qty: z.coerce.number().int().positive(),
    })
  ).min(1),
});
