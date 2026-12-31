import type { CameraPreset, PassengerOrder } from '../types/game';

export type TutorialStepId =
  | 'look_around'
  | 'open_monitor'
  | 'print_and_stamp'
  | 'payment'
  | 'completed';

export interface TutorialStepDef {
  id: TutorialStepId;
  stepNumber: number;
  totalSteps: number;
  title: string;
  message: string;
  isCompletion?: boolean;
}

export const TUTORIAL_COMPLETE_AUTO_HIDE_MS = 3000;

export const TUTORIAL_STEPS: readonly TutorialStepDef[] = [
  {
    id: 'look_around',
    stepNumber: 1,
    totalSteps: 5,
    title: 'Kontrol Pandangan',
    message: 'Geser layar untuk menoleh 360°. Cubit / scroll untuk zoom.',
  },
  {
    id: 'open_monitor',
    stepNumber: 2,
    totalSteps: 5,
    title: 'Pesanan & Monitor',
    message: 'Lihat pesanan di bar atas, lalu ketuk Monitor untuk memproses tiket.',
  },
  {
    id: 'print_and_stamp',
    stepNumber: 3,
    totalSteps: 5,
    title: 'Cetak & Stempel',
    message:
      'Sesuaikan data (atau klik Terapkan Saran), cetak tiket, lalu tekan Stempel Validasi.',
  },
  {
    id: 'payment',
    stepNumber: 4,
    totalSteps: 5,
    title: 'Pembayaran',
    message: 'Buka Laci Uang untuk kembalian tunai, atau QRIS untuk non-tunai.',
  },
  {
    id: 'completed',
    stepNumber: 5,
    totalSteps: 5,
    title: 'Siap Bertugas',
    message:
      "Siap bertugas! Cek tombol HP untuk menu lengkap & tombol '?' di Pengaturan kapan saja.",
    isCompletion: true,
  },
] as const;

export function getTutorialStepByIndex(index: number | null): TutorialStepDef | null {
  if (index === null || index < 0 || index >= TUTORIAL_STEPS.length) return null;
  return TUTORIAL_STEPS[index];
}

export function getNextTutorialStepIndex(currentIndex: number): number | null {
  if (currentIndex + 1 >= TUTORIAL_STEPS.length) return null;
  return currentIndex + 1;
}

export interface TutorialHighlightTargets {
  pulsePreset: CameraPreset | null;
  pulseContextAction: boolean;
  pulsePhone: boolean;
  pulseZoom: boolean;
  monitorAction: 'suggest' | 'print' | 'stamp' | null;
}

export function resolveTutorialHighlights(params: {
  step: TutorialStepDef | null;
  activePreset: CameraPreset;
  activeOrder: PassengerOrder | null;
  passengerAtWindow: boolean;
  ticketPrinted: boolean;
  ticketStamped: boolean;
  hasMonitorMismatch: boolean;
}): TutorialHighlightTargets {
  const empty: TutorialHighlightTargets = {
    pulsePreset: null,
    pulseContextAction: false,
    pulsePhone: false,
    pulseZoom: false,
    monitorAction: null,
  };

  const {
    step,
    activePreset,
    activeOrder,
    passengerAtWindow,
    ticketPrinted,
    ticketStamped,
    hasMonitorMismatch,
  } = params;

  if (!step) return empty;

  switch (step.id) {
    case 'look_around':
      return {
        ...empty,
        pulsePreset: 'front',
        pulseZoom: true,
      };

    case 'open_monitor':
      return {
        ...empty,
        pulsePreset: 'monitor',
      };

    case 'print_and_stamp': {
      if (activePreset !== 'monitor') {
        return {
          ...empty,
          pulsePreset: ticketPrinted ? null : 'monitor',
          pulseContextAction: ticketPrinted && !ticketStamped,
        };
      }
      if (!ticketPrinted) {
        return {
          ...empty,
          monitorAction: hasMonitorMismatch ? 'suggest' : 'print',
        };
      }
      if (!ticketStamped) {
        return {
          ...empty,
          monitorAction: 'stamp',
          pulseContextAction: true,
        };
      }
      return empty;
    }

    case 'payment': {
      if (!activeOrder || !passengerAtWindow) {
        return {
          ...empty,
          pulsePreset: 'cash_drawer',
        };
      }
      if (activeOrder.serviceType === 'wrong_counter') {
        return {
          ...empty,
          pulseContextAction: true,
        };
      }
      if (activeOrder.serviceType === 'refund') {
        return {
          ...empty,
          pulsePreset: activePreset === 'cash_drawer' ? null : 'cash_drawer',
          pulseContextAction: activePreset !== 'cash_drawer',
        };
      }
      if (activeOrder.paymentMethod === 'qris') {
        return {
          ...empty,
          pulsePreset: activePreset === 'qris' ? null : 'qris',
          pulseContextAction: true,
        };
      }
      return {
        ...empty,
        pulsePreset: activePreset === 'cash_drawer' ? null : 'cash_drawer',
        pulseContextAction: activePreset !== 'cash_drawer' || activeOrder.expectedChange === 0,
      };
    }

    case 'completed':
      return {
        ...empty,
        pulsePhone: true,
      };
  }
}
