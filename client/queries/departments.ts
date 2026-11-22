import { useQuery } from "@tanstack/react-query";
import { departmentsApi } from "@/client/api/departments";
import type { DepartmentListDTO } from "@/types/api";

export const departmentKeys = {
  all: ["departments"] as const,
};

export function useDepartments() {
  return useQuery<DepartmentListDTO[]>({
    queryKey: departmentKeys.all,
    queryFn: departmentsApi.list,
  });
}
