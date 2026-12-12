import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useQuery } from "convex/react";

export function useAuth() {
  const { isLoading: isAuthLoading, isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.currentUser);
  const access = useQuery(api.access.currentAccess);
  const { signIn, signOut } = useAuthActions();

  const isLoading = isAuthLoading || user === undefined || access === undefined;

  return {
    isLoading,
    isAuthenticated,
    user,
    access,
    isBetaApproved: access?.isApproved ?? false,
    isAdmin: access?.isAdmin ?? false,
    signIn,
    signOut,
  };
}
