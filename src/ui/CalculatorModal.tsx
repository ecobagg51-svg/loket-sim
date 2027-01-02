import { useState } from 'react';
import { formatRupiah } from '../systems/ticketSystem';
import { useModalOpenGuard } from './useModalOpenGuard';

interface CalculatorModalProps {
  onClose: () => void;
}

type Op = '+' | '-' | '*' | '/';

export function CalculatorModal({ onClose }: CalculatorModalProps) {
  const { safeClose, backdropProps, dialogProps } = useModalOpenGuard(true, onClose);
  const [display, setDisplay] = useState('0');
  const [stored, setStored] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [resetNext, setResetNext] = useState(false);

  const compute = (a: number, b: number, operator: Op): number => {
    switch (operator) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
      case '/':
        return b === 0 ? 0 : a / b;
    }
  };

  const formatNum = (val: number): string => {
    if (!Number.isFinite(val)) return '0';
    return String(Math.round(val * 100) / 100);
  };

  const handleDigit = (d: string) => {
    if (resetNext) {
      setDisplay(d === '.' ? '0.' : d);
      setResetNext(false);
      return;
    }
    if (d === '.' && display.includes('.')) return;
    if (display === '0' && d !== '.') {
      setDisplay(d);
    } else if (display.length < 12) {
      setDisplay(display + d);
    }
  };

  const handleOp = (nextOp: Op) => {
    const cur = parseFloat(display) || 0;
    if (stored !== null && op && !resetNext) {
      const res = compute(stored, cur, op);
      setStored(res);
      setDisplay(formatNum(res));
    } else {
      setStored(cur);
    }
    setOp(nextOp);
    setResetNext(true);
  };

  const handleEquals = () => {
    if (stored === null || !op) return;
    const cur = parseFloat(display) || 0;
    const res = compute(stored, cur, op);
    setDisplay(formatNum(res));
    setStored(null);
    setOp(null);
    setResetNext(true);
  };

  const handleClear = () => {
    setDisplay('0');
    setStored(null);
    setOp(null);
    setResetNext(false);
  };

  const handleBackspace = () => {
    if (resetNext) {
      setDisplay('0');
      setResetNext(false);
      return;
    }
    setDisplay((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
  };

  const numericVal = parseFloat(display);
  const rupiahPreview = Number.isFinite(numericVal) ? formatRupiah(Math.round(numericVal)) : 'Rp0';

  const keys: Array<{
    label: string;
    onClick: () => void;
    tone?: 'num' | 'op' | 'action' | 'eq';
    span?: boolean;
  }> = [
    { label: 'C', onClick: handleClear, tone: 'action' },
    { label: '⌫', onClick: handleBackspace, tone: 'action' },
    { label: '000', onClick: () => setDisplay((prev) => (resetNext || prev === '0' ? '0' : (prev + '000').slice(0, 12))), tone: 'action' },
    { label: '÷', onClick: () => handleOp('/'), tone: 'op' },
    { label: '7', onClick: () => handleDigit('7'), tone: 'num' },
    { label: '8', onClick: () => handleDigit('8'), tone: 'num' },
    { label: '9', onClick: () => handleDigit('9'), tone: 'num' },
    { label: '×', onClick: () => handleOp('*'), tone: 'op' },
    { label: '4', onClick: () => handleDigit('4'), tone: 'num' },
    { label: '5', onClick: () => handleDigit('5'), tone: 'num' },
    { label: '6', onClick: () => handleDigit('6'), tone: 'num' },
    { label: '−', onClick: () => handleOp('-'), tone: 'op' },
    { label: '1', onClick: () => handleDigit('1'), tone: 'num' },
    { label: '2', onClick: () => handleDigit('2'), tone: 'num' },
    { label: '3', onClick: () => handleDigit('3'), tone: 'num' },
    { label: '+', onClick: () => handleOp('+'), tone: 'op' },
    { label: '0', onClick: () => handleDigit('0'), tone: 'num', span: true },
    { label: '.', onClick: () => handleDigit('.'), tone: 'num' },
    { label: '=', onClick: handleEquals, tone: 'eq' },
  ];

  const toneClass = (tone?: 'num' | 'op' | 'action' | 'eq') => {
    if (tone === 'op') return 'bg-[#c58a2c] text-[#15241e] font-bold';
    if (tone === 'eq') return 'bg-[#2f855a] text-[#f4efe4] font-bold';
    if (tone === 'action') return 'bg-[#2b4238] text-[#e8dfcb] font-semibold';
    return 'bg-[#efe6d4] text-[#15241e] font-bold';
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0d1713]/85 p-2.5 sm:p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Kalkulator Meja Mini"
      {...backdropProps}
    >
      <div
        className="max-h-[90dvh] w-full max-w-[290px] overflow-y-auto rounded-2xl border border-[#c58a2c]/60 bg-[#15241e] text-[#f4efe4] shadow-2xl"
        {...dialogProps}
      >
        <div className="flex items-center justify-between border-b border-[#294037] px-3.5 py-2.5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[#e6c17d]">
              Alat Bantu Loket
            </div>
            <div className="text-xs font-bold">Kalkulator Mini</div>
          </div>
          <button
            type="button"
            onClick={safeClose}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#f4efe4]/20 bg-[#1e332b] px-3 text-xs font-semibold text-[#f4efe4] active:scale-95"
          >
            Tutup
          </button>
        </div>

        <div className="p-3">
          <div className="mb-3 rounded-xl border border-[#4f6d5c] bg-[#c7d6be] px-3 py-2 text-right text-[#18291e] shadow-inner">
            <div className="min-h-[14px] font-mono text-[10px] opacity-75">
              {stored !== null && op ? `${formatNum(stored)} ${op === '*' ? '×' : op === '/' ? '÷' : op}` : 'Cek kembalian manual'}
            </div>
            <div className="overflow-x-auto font-mono text-2xl font-bold tracking-tight">
              {display}
            </div>
            <div className="text-[10px] font-semibold opacity-80">{rupiahPreview}</div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {keys.map((key) => (
              <button
                key={key.label}
                type="button"
                onClick={key.onClick}
                className={`min-h-[46px] rounded-xl text-sm shadow-sm active:scale-95 ${
                  key.span ? 'col-span-2' : ''
                } ${toneClass(key.tone)}`}
              >
                {key.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
