import "server-only";
import { departmentRepository } from "./department.repository";

export const departmentService = {
  async listAll() {
    return departmentRepository.findAll();
  },
};
