export function LinkUsageMeter({ used, limit }) {
  const safeLimit = Math.max(1, limit || 100);
  const rawPct = Math.min(100, (used / safeLimit) * 100);
  const percentage = used > 0 && rawPct < 1 ? rawPct.toFixed(1) : String(Math.round(rawPct));
  const isNearLimit = rawPct >= 80;

  return (
    <div
      className="w-full max-w-sm rounded-2xl border border-white/85 bg-[#fcfaf6]/76 p-4 shadow-[0_12px_32px_-16px_rgba(23,24,21,0.14)] backdrop-blur-xl"
      aria-label={`${used} of ${safeLimit} links used`}
    >
      <div className="mb-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#171815]">Link quota</span>
          <span className="rounded-full bg-white/80 border border-[#171815]/8 px-2 py-0.5 text-xs font-medium text-[#4a4d44]">
            Free account
          </span>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#4a4d44]">
          <strong className="text-[#171815] font-semibold">{used}</strong> /{" "}
          {safeLimit}
          <span className="ml-1 text-xs text-[#5c5f55]">
            ({percentage}%)
          </span>
        </span>
      </div>
      <div className="bg-[#171815]/8 h-2 w-full overflow-hidden rounded-full p-0.5">
        <div
          className={`h-full origin-left rounded-full transition-transform duration-500 ease-out ${
            isNearLimit ? "bg-amber" : "bg-[#8cc600]"
          }`}
          style={{ width: "100%", transform: `scaleX(${Math.max(rawPct > 0 ? 0.025 : 0, rawPct / 100)})` }}
        />
      </div>
    </div>
  );
}
