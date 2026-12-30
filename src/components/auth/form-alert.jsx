import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/cn";

export function FormAlert({
  message,
  correlationId,
  className,
  role = "alert",
}) {
  if (!message) return null;

  return (
    <div
      role={role}
      className={cn(
        "rounded-2xl border border-destructive/25 bg-destructive/8 backdrop-blur-sm p-3.5 text-sm text-destructive",
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle
          aria-hidden="true"
          size={16}
          strokeWidth={1.5}
          className="shrink-0 mt-0.5"
        />
        <div className="flex-1 space-y-1">
          <p className="font-medium text-xs leading-relaxed">{message}</p>
          {correlationId && (
            <p className="text-xs font-mono text-destructive/80">
              Reference: {correlationId}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

