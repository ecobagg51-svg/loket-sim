interface TransitionOverlayProps {
  visible: boolean;
  label?: string;
}

/**
 * Tirai transisi fade-in/fade-out halus (0.3 detik) saat berganti mode layar.
 */
export function TransitionOverlay({ visible, label }: TransitionOverlayProps) {
  return (
    <div
      aria-hidden={!visible}
      className={`pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-[#0f1914] transition-opacity duration-300 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {label && visible && (
        <span className="rounded-xl border border-[#c58a2c]/45 bg-[#1a2c24]/95 px-4 py-2 text-xs font-bold tracking-wide text-[#f4efe4] shadow-lg">
          {label}
        </span>
      )}
    </div>
  );
}
