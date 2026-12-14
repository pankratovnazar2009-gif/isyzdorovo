"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { meViewSchema, type MeView } from "@/lib/api/types";
import { api } from "@/lib/client/api";
import { readPushState, subscribeDevice, unsubscribeDevice } from "./push-client";

const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export function useNotifications(me: MeView) {
  const queryClient = useQueryClient();
  const device = useQuery({ queryKey: ["push-device"], queryFn: readPushState, staleTime: Infinity });

  const afterChange = (next: MeView) => {
    queryClient.setQueryData(["me"], next);
    void queryClient.invalidateQueries({ queryKey: ["push-device"] });
  };

  const enable = useMutation({
    mutationFn: async () => {
      const subscription = await subscribeDevice();
      await api(meViewSchema, "/api/push/subscribe", "POST", { subscription });
      return api(meViewSchema, "/api/notify", "PUT", { enabled: true, time: me.notify.time, timeZone: timeZone() });
    },
    onSuccess: afterChange,
  });

  const disable = useMutation({
    mutationFn: async () => {
      const endpoint = await unsubscribeDevice();
      if (endpoint) await api(meViewSchema, "/api/push/subscribe", "DELETE", { endpoint });
      return api(meViewSchema, "/api/notify", "PUT", { enabled: false, time: me.notify.time, timeZone: timeZone() });
    },
    onSuccess: afterChange,
  });

  const setTime = useMutation({
    mutationFn: (time: string) => api(meViewSchema, "/api/notify", "PUT", { enabled: me.notify.enabled, time, timeZone: timeZone() }),
    onSuccess: (next) => queryClient.setQueryData(["me"], next),
  });

  const test = useMutation({
    mutationFn: () => api(z.object({ sent: z.number() }), "/api/push/test", "POST"),
  });

  const pending = enable.isPending || disable.isPending || setTime.isPending;
  const error = enable.error ?? disable.error ?? setTime.error ?? test.error;

  return {
    device,
    pending,
    error: error?.message ?? null,
    testSent: test.isSuccess,
    testPending: test.isPending,
    enable: () => enable.mutate(),
    disable: () => disable.mutate(),
    setTime: (t: string) => setTime.mutate(t),
    sendTest: () => test.mutate(),
  };
}
