import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export function useSession() {
  const queryClient = useQueryClient();
  
  const sessionQuery = useQuery({
    queryKey: ["/api/session"],
    queryFn: async () => {
      try {
        // Check if we already have a session cookie
        const response = await fetch("/api/session", { credentials: "include" });
        if (response.ok) {
          const data = await response.json();
          return data.hasSession ? data : null;
        }
        return null;
      } catch (error) {
        return null;
      }
    },
    staleTime: Infinity,
    retry: false
  });

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/session");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/session"] });
    }
  });

  // Auto-create session if none exists
  React.useEffect(() => {
    if (sessionQuery.data === null && !sessionQuery.isLoading && !createSessionMutation.isPending && !sessionQuery.isError) {
      createSessionMutation.mutate();
    }
  }, [sessionQuery.data, sessionQuery.isLoading, createSessionMutation, sessionQuery.isError]);

  return {
    hasSession: !!sessionQuery.data,
    createSession: createSessionMutation.mutate,
    isCreatingSession: createSessionMutation.isPending
  };
}
