"use client";

import { Check, X } from "lucide-react";
import { getAliasRuleStatus } from "@/lib/validation/link";

export function AliasRules({ value = "", id = "alias-rules-hint" }) {
  const rules = getAliasRuleStatus(value);
  const hasValue = Boolean(value && value.trim().length > 0);

  return (
    <ul
      id={id}
      className="mt-2 space-y-1 text-xs text-muted-foreground"
      aria-label="Alias requirements"
    >
      {rules.map((rule) => {
        const isMet = rule.met;
        return (
          <li key={rule.text} className="flex items-center gap-1.5">
            {hasValue ? (
              isMet ? (
                <>
                  <Check
                    aria-hidden="true"
                    size={13}
                    strokeWidth={2}
                    className="text-success-text shrink-0"
                  />
                  <span className="text-foreground">{rule.text}</span>
                  <span className="text-[11px] text-success-text font-medium">
                    (Met)
                  </span>
                </>
              ) : (
                <>
                  <X
                    aria-hidden="true"
                    size={13}
                    strokeWidth={2}
                    className="text-danger-text shrink-0"
                  />
                  <span className="text-danger-text font-medium">
                    {rule.text}
                  </span>
                  <span className="text-[11px] font-semibold text-danger-text">
                    (Not met)
                  </span>
                </>
              )
            ) : (
              <>
                <span
                  className="size-1.5 rounded-full bg-muted-foreground/60 shrink-0"
                  aria-hidden="true"
                />
                <span>{rule.text}</span>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

