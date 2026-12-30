import { Check, X } from "lucide-react";
import { getPasswordRules } from "@/lib/validation/password-rules";
import { cn } from "@/lib/cn";

export function PasswordStrength({ password = "", className }) {
  const rules = getPasswordRules(password);
  const metCount = rules.filter((r) => r.met).length;
  const total = Math.max(1, rules.length);
  const ratio = metCount / total;
  const label =
    !password
      ? "Enter a password"
      : metCount === total
        ? "Strong"
        : ratio >= 0.5
          ? "Fair"
          : "Weak";

  return (
    <div className={cn("space-y-2 pt-1.5", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#4a4d44]">Password strength</span>
        <span
          className={cn(
            "font-semibold",
            !password
              ? "text-[#686b61]"
              : metCount === total
                ? "text-[#4a6900]"
                : ratio >= 0.5
                  ? "text-[var(--amber-text)]"
                  : "text-destructive"
          )}
        >
          {label}
        </span>
      </div>

      {/* Segmented strength meter */}
      <div aria-hidden="true" className="flex gap-1.5">
        {rules.map((rule, idx) => (
          <span
            key={rule.id}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-200",
              idx < metCount
                ? metCount === total
                  ? "bg-[#8cc600]"
                  : ratio >= 0.5
                    ? "bg-[var(--amber)]"
                    : "bg-destructive"
                : "bg-[#171815]/10"
            )}
          />
        ))}
      </div>

      <ul
        className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-xs pt-0.5"
        aria-label="Password requirements"
      >
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              "flex items-center gap-1.5",
              rule.met ? "text-[#4a6900] font-medium" : "text-[#5c5f55]"
            )}
          >
            {rule.met ? (
              <Check
                aria-hidden="true"
                size={13}
                strokeWidth={2.5}
                className="shrink-0 text-[#6c9c00]"
              />
            ) : (
              <X
                aria-hidden="true"
                size={13}
                strokeWidth={2}
                className="shrink-0 text-[#171815]/30"
              />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

