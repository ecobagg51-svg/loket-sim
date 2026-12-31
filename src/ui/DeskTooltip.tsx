interface DeskTooltipProps {
  label: string | null;
}

/** Tooltip ringkas 1 detik di area atas tanpa menutupi tombol bawah */
export function DeskTooltip({ label }: DeskTooltipProps) {
  if (!label) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-14 z-30 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#c58a2c]/65 bg-[#15241e]/95 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#f4efe4] shadow-md"
    >
      {label}
    </div>
  );
}
