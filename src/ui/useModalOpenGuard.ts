import { useEffect, useRef } from 'react';
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';

export const MODAL_CLOSE_GUARD_MS = 380;

/**
 * Prevents trailing touch/ghost clicks from 3D canvas taps from immediately
 * dismissing a freshly opened modal via its backdrop or close button.
 * Works for both conditionally-mounted modals (open=true) and `open`-prop modals.
 */
export function useModalOpenGuard(
  open: boolean,
  onClose: () => void,
  guardMs: number = MODAL_CLOSE_GUARD_MS,
) {
  const guardUntilRef = useRef<number>(
    typeof performance !== 'undefined' ? performance.now() + guardMs : 0,
  );
  const closingLockRef = useRef<number>(0);
  const startedInsideRef = useRef<boolean>(false);

  useEffect(() => {
    if (open && typeof performance !== 'undefined') {
      guardUntilRef.current = performance.now() + guardMs;
      closingLockRef.current = 0;
      startedInsideRef.current = false;
    }
  }, [open, guardMs]);

  const safeClose = (e?: ReactMouseEvent | ReactPointerEvent) => {
    e?.stopPropagation();
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    if (now < guardUntilRef.current || now < closingLockRef.current) return;
    closingLockRef.current = now + guardMs;
    onClose();
  };

  const backdropProps = {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      startedInsideRef.current = e.target !== e.currentTarget;
      if (e.target === e.currentTarget) {
        e.stopPropagation();
      }
    },
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => {
      if (e.target !== e.currentTarget) return;
      e.stopPropagation();
      if (startedInsideRef.current) {
        startedInsideRef.current = false;
        return;
      }
      safeClose(e);
    },
    onClick: (e: ReactMouseEvent<HTMLElement>) => {
      if (e.target !== e.currentTarget) return;
      e.stopPropagation();
      if (startedInsideRef.current) {
        startedInsideRef.current = false;
        return;
      }
      safeClose(e);
    },
  };

  const dialogProps = {
    onClick: (e: ReactMouseEvent<HTMLElement>) => e.stopPropagation(),
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      startedInsideRef.current = true;
      e.stopPropagation();
    },
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => e.stopPropagation(),
  };

  return { safeClose, backdropProps, dialogProps };
}
