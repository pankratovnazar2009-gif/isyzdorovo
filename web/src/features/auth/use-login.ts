"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { loginBodySchema } from "@/lib/api/types";
import { api } from "@/lib/client/api";
import { normalizeUaPhone } from "@/lib/domain/phone";

const formSchema = loginBodySchema.refine((v) => normalizeUaPhone(v.phone) !== null, {
  message: "Схоже, номер неповний. Приклад: 067 123 45 67",
  path: ["phone"],
});
type FormValues = z.infer<typeof formSchema>;

export function useLogin() {
  const router = useRouter();
  const form = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { phone: "" } });
  const mutation = useMutation({
    mutationFn: (values: FormValues) => api(z.object({ isNew: z.boolean() }), "/api/auth/login", "POST", values),
    onSuccess: () => {
      router.replace("/");
      router.refresh();
    },
  });
  const onSubmit = form.handleSubmit((values) => mutation.mutate(values));
  return { form, onSubmit, isPending: mutation.isPending || mutation.isSuccess, serverError: mutation.error?.message ?? null };
}
