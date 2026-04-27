export interface ApiResponse<T> {
  data: T;
}

export interface TicketItem {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
}

export interface TicketDetail {
  id: string;
  name: string;
  price: number;
}

export interface GuestCheckoutPayload {
  ticketId: string;
  quantity: number;
  paymentMethod: "va_bca" | "qris" | "ewallet";
  buyer: {
    name: string;
    email: string;
    whatsapp: string;
  };
}

export interface GuestCheckoutResult {
  ticketToken: string;
}

export interface GuestTicket {
  eventName: string;
  buyerName: string;
  quantity: number;
  qrCodeUrl?: string;
}

export interface PdfResult {
  url: string;
}

export interface GoogleWalletResult {
  saveUrl: string;
}

export interface AdminLoginResult {
  token: string;
}

export interface AnalyticsOverview {
  totalSalesToday: number;
  topTicketName: string;
  remainingStock: number;
}

export type OrderStatus = "paid" | "pending" | "expired";

export interface OrderItem {
  id: string;
  buyer: string;
  total: number;
  status: OrderStatus;
}

export interface OrderDetail {
  id: string;
  buyerName: string;
  buyerEmail: string;
  buyerWhatsapp: string;
  eventName: string;
  quantity: number;
  total: number;
  status: OrderStatus;
}

export interface PresignPayload {
  fileName: string;
  contentType: string;
  folder: string;
  extension: string;
}

export interface PresignResult {
  uploadUrl: string;
  fileUrl: string;
}

export interface CreateTicketPayload {
  name: string;
  category: string;
  price: number;
  stock: number;
  posterUrl: string;
}
