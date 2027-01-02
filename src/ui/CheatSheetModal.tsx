import {
  CATEGORY_MULTIPLIERS,
  CLASS_MULTIPLIERS,
  STATIONS,
  formatRupiah,
} from '../systems/ticketSystem';
import { useModalOpenGuard } from './useModalOpenGuard';

interface CheatSheetModalProps {
  open: boolean;
  onClose: () => void;
}

export function CheatSheetModal({ open, onClose }: CheatSheetModalProps) {
  const { safeClose, backdropProps, dialogProps } = useModalOpenGuard(open, onClose);
  if (!open) return null;

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0d1814]/88 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Buku Kode dan Tarif Stasiun"
      {...backdropProps}
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#c58a2c]/50 bg-[#f4efe4] text-[#15241e] shadow-2xl"
        {...dialogProps}
      >
        <div className="flex items-center justify-between border-b border-[#c9bea6] bg-[#1e332b] px-4 py-3 text-[#f4efe4]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#e8c468]">
              Buku Saku Meja
            </div>
            <h2 className="text-base font-bold">Kode &amp; Tarif Dasar Stasiun</h2>
          </div>
          <button
            type="button"
            onClick={safeClose}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#4c6f60] bg-[#15241e] text-base font-bold text-[#f4efe4] active:scale-95"
            aria-label="Tutup"
          >
            ×
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <div className="overflow-x-auto rounded-xl border border-[#cfc4ae] bg-[#efe6d4]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#cfc4ae] bg-[#e3d7c0] text-[11px] uppercase text-[#2c443a]">
                  <th className="px-2.5 py-2 font-bold">Kode</th>
                  <th className="px-2.5 py-2 font-bold">Stasiun</th>
                  <th className="px-2 py-2 text-right font-bold">Eko</th>
                  <th className="px-2 py-2 text-right font-bold">Bis</th>
                  <th className="px-2 py-2 text-right font-bold">Eks</th>
                </tr>
              </thead>
              <tbody>
                {STATIONS.map((st) => {
                  const eko = Math.round((st.baseFare * CLASS_MULTIPLIERS.Ekonomi) / 500) * 500;
                  const bis = Math.round((st.baseFare * CLASS_MULTIPLIERS.Bisnis) / 500) * 500;
                  const eks = Math.round((st.baseFare * CLASS_MULTIPLIERS.Eksekutif) / 500) * 500;
                  return (
                    <tr
                      key={st.code}
                      className="border-b border-[#d8ceb8] last:border-b-0"
                    >
                      <td className="px-2.5 py-2 font-mono font-bold text-[#1e332b]">
                        {st.code}
                      </td>
                      <td className="px-2.5 py-2">
                        <div className="font-semibold text-[#15241e]">{st.name}</div>
                        <div className="text-[10px] text-[#55665f]">{st.trainName}</div>
                      </td>
                      <td className="px-2 py-2 text-right font-mono text-[11px]">
                        {formatRupiah(eko).replace('Rp', '')}
                      </td>
                      <td className="px-2 py-2 text-right font-mono text-[11px]">
                        {formatRupiah(bis).replace('Rp', '')}
                      </td>
                      <td className="px-2 py-2 text-right font-mono text-[11px] font-semibold">
                        {formatRupiah(eks).replace('Rp', '')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-[#cfc4ae] bg-[#efe6d4] p-2.5">
              <div className="font-bold text-[#1e332b]">Diskon Kategori</div>
              <div className="mt-1 text-[11px] text-[#3a4f46]">
                Pelajar: {Math.round((1 - CATEGORY_MULTIPLIERS.pelajar) * 100)}% (tunjukkan KTM)
              </div>
              <div className="text-[11px] text-[#3a4f46]">
                Lansia: {Math.round((1 - CATEGORY_MULTIPLIERS.lansia) * 100)}% (tunjukkan KTP)
              </div>
            </div>
            <div className="rounded-xl border border-[#cfc4ae] bg-[#efe6d4] p-2.5">
              <div className="font-bold text-[#1e332b]">Pengali Kelas</div>
              <div className="mt-1 text-[11px] text-[#3a4f46]">
                Ekonomi ×{CLASS_MULTIPLIERS.Ekonomi} · Bisnis ×{CLASS_MULTIPLIERS.Bisnis}
              </div>
              <div className="text-[11px] text-[#3a4f46]">
                Eksekutif ×{CLASS_MULTIPLIERS.Eksekutif}
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-[#cfc4ae] bg-[#efe6d4] p-2.5 text-xs">
            <div className="font-bold text-[#1e332b]">Aturan Kupon Bagasi Ekstra &amp; Go-Show</div>
            <ul className="mt-1 space-y-0.5 text-[11px] text-[#3a4f46]">
              <li>• Kardus Besar: +Rp15.000 · Paket Kerajinan Tangan: +Rp20.000</li>
              <li>• Sepeda Lipat / Peti Kayu Besar: +Rp25.000 (wajib centang Kupon Bagasi)</li>
              <li>• Tiket Go-Show (≤ 2 jam sebelum berangkat): diskon khusus loket -20%</li>
              <li>• Catatan: barang bawaan non-hewan (tanpa hewan peliharaan di kabin lokal)</li>
            </ul>
          </div>

          <p className="text-[11px] text-[#4c5f57]">
            Tarif juga menyesuaikan event tahunan (Lebaran, HUT RI, Natal, atau Tahun Baru).
          </p>
        </div>
      </div>
    </div>
  );
}
