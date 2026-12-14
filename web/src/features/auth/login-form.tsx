"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLogin } from "./use-login";

export function LoginForm() {
  const { form, onSubmit, isPending, serverError } = useLogin();
  const fieldError = form.formState.errors.phone?.message;
  const error = fieldError ?? serverError;

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="phone" className="text-small font-bold">
        Номер телефону
      </label>
      <div
        className={`mt-2 flex h-14 items-center gap-3 rounded-md border-[1.5px] bg-surface px-4 transition-colors duration-[var(--duration-micro)] focus-within:border-ink ${
          error ? "border-danger" : "border-line-strong"
        }`}
      >
        <span className="font-bold text-muted" aria-hidden>
          +380
        </span>
        <span className="h-6 w-px bg-line-strong" aria-hidden />
        <input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="67 123 45 67"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "phone-error" : "phone-hint"}
          className="w-full bg-transparent text-lead font-semibold tracking-wide text-text outline-none placeholder:font-medium placeholder:text-faint"
          {...form.register("phone")}
        />
      </div>
      {error ? (
        <p id="phone-error" role="alert" className="mt-2 text-small font-semibold text-danger">
          {error}
        </p>
      ) : (
        <p id="phone-hint" className="mt-2 text-small text-muted">
          Без SMS і паролів — просто номер, щоб зберегти твоє меню.
        </p>
      )}
      <Button type="submit" variant="dark" size="lg" block className="mt-6" disabled={isPending}>
        {isPending ? "Входимо…" : "Почати"}
        <ArrowRight size={20} aria-hidden />
      </Button>
    </form>
  );
}
