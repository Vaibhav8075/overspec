import type { ComponentPropsWithoutRef, ReactNode } from "react";

interface FieldProps {
  id: string;
  label: ReactNode;
  help?: string;
  error?: string;
  /** True when the description did not say, so the value is our estimate. */
  guessed?: boolean;
}

/** Ids of the texts a screen reader should read out with the field. */
export function describedBy({ id, help, error, guessed }: Omit<FieldProps, "label">): string | undefined {
  return [error && `${id}-error`, guessed && `${id}-guessed`, help && `${id}-help`].filter(Boolean).join(" ") || undefined;
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${id}-error`} className="mt-1.5 font-semibold text-excess">
      {error}
    </p>
  );
}

export function Guessed({ id }: { id: string }) {
  return (
    <p id={`${id}-guessed`} className="mt-1.5 text-base font-semibold">
      Our estimate
    </p>
  );
}

function FieldShell({ id, label, help, error, guessed, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      {children}
      <FieldError id={id} error={error} />
      {guessed && <Guessed id={id} />}
      {help && (
        <p id={`${id}-help`} className="mt-1.5 text-pretty text-base leading-snug text-soft">
          {help}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = FieldProps &
  Omit<ComponentPropsWithoutRef<"input">, "id" | "onChange"> & {
    suffix?: string;
    onText: (text: string) => void;
  };

/** A text input. Numbers use it too, so "40k" can be typed and clearing it leaves it empty. */
export function TextField({ id, label, help, error, guessed, suffix, onText, ...input }: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} help={help} error={error} guessed={guessed}>
      <div className="relative">
        <input
          {...input}
          id={id}
          className={`field ${guessed ? "field-guessed" : ""} ${suffix ? "pr-9" : ""}`}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy({ id, help, error, guessed })}
          onChange={(event) => onText(event.target.value)}
        />
        {suffix && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-soft">
            {suffix}
          </span>
        )}
      </div>
    </FieldShell>
  );
}

type SelectFieldProps = FieldProps & {
  value: string;
  prompt: string;
  onValue: (value: string) => void;
  children: ReactNode;
};

export function SelectField({ id, label, help, error, guessed, value, prompt, onValue, children }: SelectFieldProps) {
  return (
    <FieldShell id={id} label={label} help={help} error={error} guessed={guessed}>
      <select
        id={id}
        className={`field ${guessed ? "field-guessed" : ""}`}
        value={value}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy({ id, help, error, guessed })}
        onChange={(event) => onValue(event.target.value)}
      >
        <option value="" disabled>
          {prompt}
        </option>
        {children}
      </select>
    </FieldShell>
  );
}
