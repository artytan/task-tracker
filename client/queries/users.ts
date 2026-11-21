import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { usersApi } from "@/client/api/user";

export function useCurrentUser() {
  const { data, status, update } = useSession();
  return {
    user: data?.user ?? null,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
    refreshSession: update,
  };
}

export const supervisorKeys = {
  all: ["users", "supervisors"] as const,
};

export function useSupervisors() {
  return useQuery({
    queryKey: supervisorKeys.all,
    queryFn: usersApi.listSupervisors,
  });
}
