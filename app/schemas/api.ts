import { z } from "zod";

export const ticketItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  price: z.number(),
  stock: z.number(),
  image: z.string()
});

export const ticketDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number()
});

export const guestCheckoutResultSchema = z.object({
  ticketToken: z.string()
});

export const guestCheckoutPayloadSchema = z.object({
  ticketId: z.string().min(1),
  quantity: z.number().int().min(1),
  paymentMethod: z.enum(["va_bca", "qris", "ewallet"]),
  buyer: z.object({
    name: z.string().min(3),
    email: z.email(),
    whatsapp: z.string().min(9)
  })
});

export const guestTicketSchema = z.object({
  eventName: z.string(),
  buyerName: z.string(),
  quantity: z.number(),
  qrCodeUrl: z.string().optional()
});

export const pdfResultSchema = z.object({
  url: z.string()
});

export const googleWalletResultSchema = z.object({
  saveUrl: z.string()
});

export const adminLoginResultSchema = z.object({
  token: z.string()
});

export const adminLoginPayloadSchema = z.object({
  email: z.email(),
  password: z.string().min(1)
});

export const analyticsOverviewSchema = z.object({
  totalSalesToday: z.number(),
  topTicketName: z.string(),
  remainingStock: z.number()
});

export const orderStatusSchema = z.enum(["paid", "pending", "expired"]);

export const orderItemSchema = z.object({
  id: z.string(),
  buyer: z.string(),
  total: z.number(),
  status: orderStatusSchema
});

export const orderDetailSchema = z.object({
  id: z.string(),
  buyerName: z.string(),
  buyerEmail: z.string(),
  buyerWhatsapp: z.string(),
  eventName: z.string(),
  quantity: z.number(),
  total: z.number(),
  status: orderStatusSchema
});

export const presignResultSchema = z.object({
  uploadUrl: z.string(),
  fileUrl: z.string()
});

export const presignPayloadSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.string().min(1),
  folder: z.string().min(1),
  extension: z.string().min(1)
});

export const createTicketPayloadSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  price: z.number().min(0),
  stock: z.number().int().min(0),
  posterUrl: z.string()
});
