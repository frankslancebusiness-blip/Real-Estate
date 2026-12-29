import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  label?: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  minLength?: number | undefined;
  helperText?: string | undefined;
  enterKeyHint?: "done" | "next" | "go";
};

export function PasswordField({
  label = "Password *",
  name,
  value,
  onChange,
  autoComplete,
  minLength,
  helperText,
  enterKeyHint = "done",
}: Props) {
  const [shown, setShown] = useState(false);
  const inputId = useId();
  const helpId = useId();

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={inputId} className="eyebrow text-[0.65rem] text-foreground">
          {label}
        </Label>
        <button
          type="button"
          aria-pressed={shown}
          aria-controls={inputId}
          onClick={() => setShown((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-gold-deep hover:text-foreground"
        >
          {shown ? <EyeOff className="size-3.5" aria-hidden="true" /> : <Eye className="size-3.5" aria-hidden="true" />}
          {shown ? "Hide" : "Show"}
        </button>
      </div>
      <Input
        id={inputId}
        name={name}
        type={shown ? "text" : "password"}
        autoComplete={autoComplete}
        enterKeyHint={enterKeyHint}
        minLength={minLength}
        required
        aria-describedby={helperText ? helpId : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 h-12 rounded-none border-input bg-background px-4 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring"
      />
      {helperText ? (
        <p id={helpId} className="mt-1.5 text-xs text-muted-foreground">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
