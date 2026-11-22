import "server-only";
import { adminRepository } from "./admin.repository";

export const adminService = {
  async getStats() {
    return adminRepository.getStats();
  },
};
