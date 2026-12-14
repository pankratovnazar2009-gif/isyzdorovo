"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { meViewSchema } from "@/lib/api/types";
import { api } from "@/lib/client/api";

export function useMe() {
  return useQuery({ queryKey: ["me"], queryFn: () => api(meViewSchema, "/api/me") });
}

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api(z.object({ ok: z.boolean() }), "/api/auth/logout", "POST"),
    onSuccess: () => {
      queryClient.clear();
      router.replace("/login");
      router.refresh();
    },
  });
}
