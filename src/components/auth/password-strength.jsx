import { Check, X } from "lucide-react";
import { getPasswordRules } from "@/lib/validation/password-rules";
import { cn } from "@/lib/cn";

export function PasswordStrength({ password = "", className }) {
  const rules = getPasswordRules(password);

  return (
    <div className={cn("space-y-1.5 pt-1", className)}>
      <p className="text-xs font-medium text-muted-foreground">
        Password requirements:
      </p>
      <ul className="space-y-1 text-xs" aria-label="Password requirements">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              "flex items-center gap-2",
              rule.met ? "text-success-text" : "text-muted-foreground"
            )}
          >
            {rule.met ? (
              <Check
                aria-hidden="true"
                size={14}
                strokeWidth={2}
                className="shrink-0 text-success-text"
              />
            ) : (
              <X
                aria-hidden="true"
                size={14}
                strokeWidth={2}
                className="shrink-0 text-muted-foreground/60"
              />
            )}
            <span>{rule.label}</span>
            <span className="font-medium text-[11px]">
              ({rule.met ? "Met" : "Not met"})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

