import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { placementsApi } from "@/client/api/placement";
import { placementKeys } from "@/client/queries/placement";
import type { AssignAttacheInput } from "@/schemas/placement.schema";
import { adminKeys } from "@/client/queries/admin";
import { departmentKeys } from "@/client/queries/departments";
import { supervisorKeys } from "@/client/queries/users";
import { ApiError } from "@/lib/axios";

export function useAssignAttache() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: AssignAttacheInput) =>
      placementsApi.assignAttache(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: placementKeys.lists() });
      qc.invalidateQueries({ queryKey: adminKeys.stats });
      qc.invalidateQueries({ queryKey: departmentKeys.all });
      toast.success("Attaché assigned successfully");
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to assign attaché",
      );
    },
  });
}

export function useUpdatePlacementStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "ACTIVE" | "COMPLETED" | "TERMINATED";
    }) => placementsApi.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: placementKeys.lists() });
      qc.invalidateQueries({ queryKey: adminKeys.stats });
      qc.invalidateQueries({ queryKey: departmentKeys.all });
      toast.success("Placement updated");
    },
    onError: (err: unknown) => {
      toast.error(err instanceof ApiError ? err.message : "Update failed");
    },
  });
}
