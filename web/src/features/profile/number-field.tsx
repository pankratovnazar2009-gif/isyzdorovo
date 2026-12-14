"use client";

import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  id: string;
  label: string;
  unit: string;
  error?: string;
};

/** Числове поле з підписом і одиницею виміру; помилка прив'язана через aria-describedby. */
export function NumberField({ id, label, unit, error, ...input }: Props) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="text-small font-bold">
        {label}
      </label>
      <div
        className={`mt-2 flex h-13 items-center gap-1.5 rounded-md border-[1.5px] bg-surface px-3 transition-colors duration-[var(--duration-micro)] focus-within:border-ink ${
          error ? "border-danger" : "border-line"
        }`}
      >
        <input
          id={id}
          type="number"
          inputMode="decimal"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="num w-full min-w-0 bg-transparent text-lead font-semibold text-text outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          {...input}
        />
        <span className="text-small font-semibold text-muted">{unit}</span>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-label font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
