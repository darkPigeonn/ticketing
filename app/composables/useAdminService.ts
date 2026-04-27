import { useAdminService as createAdminService } from "~/services/admin";

export const useAdminService = () => {
  return createAdminService();
};
