import type {
  AdminLoginResult,
  AnalyticsOverview,
  ApiResponse,
  CreateTicketPayload,
  OrderDetail,
  OrderItem,
  PresignPayload,
  PresignResult
} from "~/types/api";
import {
  adminLoginPayloadSchema,
  adminLoginResultSchema,
  analyticsOverviewSchema,
  createTicketPayloadSchema,
  orderDetailSchema,
  orderItemSchema,
  presignPayloadSchema,
  presignResultSchema
} from "~/schemas/api";
import { withApiError } from "~/utils/api-error";
import { parseBySchema } from "~/utils/schema";
import { z } from "zod";

export const useAdminService = () => {
  const api = useApi();

  const login = async (email: string, password: string) => {
    return withApiError(async () => {
      const safePayload = parseBySchema(adminLoginPayloadSchema, { email, password }, "payload login");
      const { data } = await api.post<ApiResponse<AdminLoginResult>>("/admin/auth/login", safePayload);
      return parseBySchema(adminLoginResultSchema, data.data, "login admin");
    }, "Login gagal.");
  };

  const getAnalyticsOverview = async () => {
    return withApiError(async () => {
      const { data } = await api.get<ApiResponse<AnalyticsOverview>>("/admin/analytics/overview");
      return parseBySchema(analyticsOverviewSchema, data.data, "analytics overview");
    }, "Gagal memuat analytics.");
  };

  const getOrders = async () => {
    return withApiError(async () => {
      const { data } = await api.get<ApiResponse<OrderItem[]>>("/admin/orders");
      return parseBySchema(z.array(orderItemSchema), data.data, "daftar order");
    }, "Gagal memuat daftar order.");
  };

  const getOrderDetail = async (id: string) => {
    return withApiError(async () => {
      const { data } = await api.get<ApiResponse<OrderDetail>>(`/admin/orders/${id}`);
      return parseBySchema(orderDetailSchema, data.data, "detail order");
    }, "Gagal memuat detail order.");
  };

  const resendTicketEmail = async (id: string) => {
    await withApiError(async () => api.post(`/admin/orders/${id}/resend-email`), "Gagal mengirim ulang email tiket.");
  };

  const confirmOrderManual = async (id: string) => {
    await withApiError(async () => api.post(`/admin/orders/${id}/confirm-manual`), "Gagal konfirmasi manual.");
  };

  const createPresign = async (payload: PresignPayload) => {
    return withApiError(async () => {
      const safePayload = parseBySchema(presignPayloadSchema, payload, "payload presign");
      const { data } = await api.post<ApiResponse<PresignResult>>("/admin/files/presign", safePayload);
      return parseBySchema(presignResultSchema, data.data, "presign upload");
    }, "Gagal membuat URL upload.");
  };

  const createTicket = async (payload: CreateTicketPayload) => {
    await withApiError(async () => {
      const safePayload = parseBySchema(createTicketPayloadSchema, payload, "payload create ticket");
      await api.post("/admin/tickets", safePayload);
    }, "Gagal menyimpan tiket.");
  };

  return {
    login,
    getAnalyticsOverview,
    getOrders,
    getOrderDetail,
    resendTicketEmail,
    confirmOrderManual,
    createPresign,
    createTicket
  };
};
