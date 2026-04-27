import type {
  ApiResponse,
  GuestCheckoutPayload,
  GuestCheckoutResult,
  GuestTicket,
  GoogleWalletResult,
  PdfResult,
  TicketDetail,
  TicketItem
} from "~/types/api";
import {
  guestCheckoutPayloadSchema,
  googleWalletResultSchema,
  guestCheckoutResultSchema,
  guestTicketSchema,
  pdfResultSchema,
  ticketDetailSchema,
  ticketItemSchema
} from "~/schemas/api";
import { withApiError } from "~/utils/api-error";
import { parseBySchema } from "~/utils/schema";
import { z } from "zod";

export const usePublicService = () => {
  const api = useApi();

  const getTickets = async (category?: string) => {
    return withApiError(async () => {
      const { data } = await api.get<ApiResponse<TicketItem[]>>("/tickets", {
        params: category && category !== "all" ? { category } : {}
      });
      return parseBySchema(z.array(ticketItemSchema), data.data, "daftar tiket");
    }, "Gagal memuat daftar tiket.");
  };

  const getTicketById = async (id: string) => {
    return withApiError(async () => {
      const { data } = await api.get<ApiResponse<TicketDetail>>(`/tickets/${id}`);
      return parseBySchema(ticketDetailSchema, data.data, "detail tiket");
    }, "Gagal memuat detail tiket.");
  };

  const guestCheckout = async (payload: GuestCheckoutPayload) => {
    return withApiError(async () => {
      const safePayload = parseBySchema(guestCheckoutPayloadSchema, payload, "payload checkout");
      const { data } = await api.post<ApiResponse<GuestCheckoutResult>>("/orders/guest-checkout", safePayload);
      return parseBySchema(guestCheckoutResultSchema, data.data, "hasil checkout");
    }, "Gagal membuat pesanan.");
  };

  const getGuestTicket = async (token: string) => {
    return withApiError(async () => {
      const { data } = await api.get<ApiResponse<GuestTicket>>(`/guest/tickets/${token}`);
      return parseBySchema(guestTicketSchema, data.data, "tiket tamu");
    }, "Tiket tidak ditemukan.");
  };

  const getTicketPdf = async (token: string) => {
    return withApiError(async () => {
      const { data } = await api.get<ApiResponse<PdfResult>>(`/guest/tickets/${token}/pdf`);
      return parseBySchema(pdfResultSchema, data.data, "pdf tiket");
    }, "Gagal mengunduh PDF tiket.");
  };

  const getGoogleWalletLink = async (token: string) => {
    return withApiError(async () => {
      const { data } = await api.get<ApiResponse<GoogleWalletResult>>(`/guest/tickets/${token}/google-wallet`);
      return parseBySchema(googleWalletResultSchema, data.data, "google wallet");
    }, "Gagal membuka Google Wallet.");
  };

  return {
    getTickets,
    getTicketById,
    guestCheckout,
    getGuestTicket,
    getTicketPdf,
    getGoogleWalletLink
  };
};
