import { Building2, Check, Lock, X } from 'lucide-react';
import type { CareerRank, StationId } from '../types/game';
import { isStationUnlocked, STATION_VARIANTS } from '../systems/stationSystem';

interface StationTransferModalProps {
  activeStationId: StationId;
  careerRank: CareerRank;
  onSelectStation: (id: StationId) => void;
  onClose: () => void;
}

export function StationTransferModal({
  activeStationId,
  careerRank,
  onSelectStation,
  onClose,
}: StationTransferModalProps) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/76 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="transfer-title"
        className="flex max-h-[88vh] w-full max-w-md flex-col animate-panel-in rounded-2xl border border-[#c58a2c]/55 bg-[#f4efe4] text-[#182620] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e332b] text-[#e8c373]">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="transfer-title"
                className="text-base font-bold text-[#182620] sm:text-lg"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Mutasi & Penempatan Stasiun
              </h2>
              <p className="text-[11px] text-[#52615a]">
                Pangkat saat ini: {careerRank}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup mutasi stasiun"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {STATION_VARIANTS.map((st) => {
            const unlocked = isStationUnlocked(st.id, careerRank);
            const active = st.id === activeStationId;
            return (
              <div
                key={st.id}
                className={`rounded-xl border p-3.5 ${
                  active
                    ? 'border-[#2b7352] bg-[#e6f0eb]'
                    : unlocked
                      ? 'border-[#1e332b]/15 bg-[#efe6d4]'
                      : 'border-[#1e332b]/10 bg-[#e8dfd0]/80 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#182620]">
                      {st.name}
                      <span className="ml-1.5 font-mono text-[11px] font-medium text-[#52615a]">
                        · {st.code}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#4a5b53]">{st.description}</p>
                    <p className="mt-1 text-[11px] font-medium text-[#607068]">
                      Syarat: {st.minRank} · Kepadatan ×{st.trafficMultiplier.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 flex justify-end">
                  {active ? (
                    <span className="flex min-h-[36px] items-center gap-1 rounded-lg bg-[#2b7352]/15 px-3 text-xs font-semibold text-[#2b7352]">
                      <Check className="h-3.5 w-3.5" />
                      Stasiun Aktif
                    </span>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectStation(st.id)}
                      className="min-h-[38px] rounded-lg bg-[#2b7352] px-4 text-xs font-semibold text-[#f7f2e8] hover:bg-[#338761]"
                    >
                      Pindah ke Sini
                    </button>
                  ) : (
                    <span className="flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#6e746f]">
                      <Lock className="h-3.5 w-3.5" />
                      Perlu {st.minRank}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
