import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { usersApi } from "@/client/api/user";
import type {
  RegisterSupervisorInput,
  UpdateCredentialsInput,
} from "@/schemas/user.schema";
import { ApiError } from "@/lib/axios";

const SUPERVISOR_KEY = ["users", "supervisors"] as const;

export function useRegisterSupervisor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: RegisterSupervisorInput) =>
      usersApi.registerSupervisor(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SUPERVISOR_KEY });
      qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      qc.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Supervisor registered");
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to register supervisor",
      );
    },
  });
}

export function useUpdateCredentials() {
  const { update } = useSession();
  return useMutation({
    mutationFn: (input: UpdateCredentialsInput) =>
      usersApi.updateCredentials(input),
    onSuccess: async () => {
      await update();
      toast.success("Profile updated");
    },
    onError: (err: unknown) => {
      toast.error(err instanceof ApiError ? err.message : "Update failed");
    },
  });
}

export function useSetUserActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      usersApi.setActive(id, isActive),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: SUPERVISOR_KEY });
      qc.invalidateQueries({ queryKey: ["placements"] });
      qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success(vars.isActive ? "Account activated" : "Account deactivated");
    },
    onError: (err: unknown) => {
      toast.error(err instanceof ApiError ? err.message : "Update failed");
    },
  });
}
