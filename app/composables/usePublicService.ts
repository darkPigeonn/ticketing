import { usePublicService as createPublicService } from "~/services/public";

export const usePublicService = () => {
  return createPublicService();
};
