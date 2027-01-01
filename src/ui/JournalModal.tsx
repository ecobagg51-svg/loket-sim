import { useState } from 'react';
import { Award, BookMarked, CalendarCheck2, Flame, Package, Soup, Trophy, Users, Wallet, X } from 'lucide-react';
import type {
  JournalStats,
  LostItemRecord,
  PersonalRecords,
  RegularId,
  RegularRelation,
} from '../types/game';
import {
  ACHIEVEMENTS,
  getFavoriteRoute,
  getMostCommonWeather,
} from '../systems/stationSystem';
import { REGULAR_PROFILES } from '../systems/regularsSystem';
import { formatRupiah } from '../systems/ticketSystem';

import { canArchiveLostItem } from '../systems/boothOpsSystem';

interface JournalModalProps {
  totalTicketsSold: number;
  totalShiftsCompleted: number;
  totalPassengersServed: number;
  journalStats: JournalStats;
  unlockedAchievements: string[];
  regularRelations: Record<RegularId, RegularRelation>;
  lostFoundHistory: LostItemRecord[];
  currentDayOfYear?: number;
  currentYear?: number;
  personalRecords?: PersonalRecords;
  onArchiveLostItem?: (itemId: string) => void;
  onClose: () => void;
}

export function JournalModal({
  totalTicketsSold,
  totalShiftsCompleted,
  totalPassengersServed,
  journalStats,
  unlockedAchievements,
  regularRelations,
  lostFoundHistory,
  currentDayOfYear = 1,
  currentYear = 1,
  personalRecords,
  onArchiveLostItem,
  onClose,
}: JournalModalProps) {
  const [tab, setTab] = useState<'stats' | 'records' | 'regulars' | 'achievements' | 'lost'>('stats');
  const rec: PersonalRecords = personalRecords ?? {
    maxPassengersInShift: 0,
    maxPassengersDate: '-',
    highestPersonalBalance: 0,
    highestBalanceDate: '-',
    totalBaksoMieBowls: 0,
    bestAccuracyStreak: 0,
    currentAccuracyStreak: 0,
    longestServiceDays: totalShiftsCompleted,
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0f1914]/76 p-3 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="journal-title"
        className="flex max-h-[90vh] w-full max-w-lg flex-col animate-panel-in rounded-2xl border border-[#c58a2c]/55 bg-[#f4efe4] text-[#182620] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#1e332b]/12 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e332b] text-[#e8c373]">
              <BookMarked className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="journal-title"
                className="text-base font-bold text-[#182620] sm:text-lg"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Jurnal & Pencapaian
              </h2>
              <p className="text-[11px] text-[#52615a]">
                {unlockedAchievements.length}/{ACHIEVEMENTS.length} lencana terbuka ·{' '}
                {totalShiftsCompleted} hari kerja
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jurnal"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#3d4d46] hover:bg-[#e5dcc9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 border-b border-[#1e332b]/10 bg-[#eae1cf] p-1.5">
          {(
            [
              { id: 'stats', label: 'Rekap' },
              { id: 'records', label: 'Rekor' },
              { id: 'regulars', label: 'Langganan' },
              { id: 'achievements', label: 'Lencana' },
              { id: 'lost', label: 'Lost&F' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[36px] rounded-lg px-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap sm:text-xs ${
                tab === t.id
                  ? 'bg-[#1e332b] text-[#f4efe4]'
                  : 'text-[#3e4f47] hover:bg-[#ded3bc]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {tab === 'stats' && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[#1e332b]/12 bg-[#ebe2cf] p-3">
                  <div className="text-[11px] text-[#52615a]">Total Tiket Terjual</div>
                  <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#1e332b]">
                    {totalTicketsSold}
                  </div>
                </div>
                <div className="rounded-xl border border-[#1e332b]/12 bg-[#ebe2cf] p-3">
                  <div className="text-[11px] text-[#52615a]">Penumpang Dilayani</div>
                  <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#2b7352]">
                    {totalPassengersServed}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Rute Terfavorit</span>
                  <span className="font-semibold text-[#182620]">
                    {getFavoriteRoute(journalStats)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Cuaca Paling Sering</span>
                  <span className="font-semibold text-[#182620]">
                    {getMostCommonWeather(journalStats)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Barang Kembali (Lost & Found)</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.lostFoundReturned}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Oleh-oleh Diterima</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.giftsReceived}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Shift Musim Event Ramai</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.mudikShifts}
                  </span>
                </div>
                <div className="border-t border-[#1e332b]/12 pt-1.5 flex justify-between">
                  <span className="text-[#4a5b53]">Tiket Rombongan (3–6 kursi)</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.groupTicketsServed ?? 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Tiket Pulang-Pergi (PP)</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.roundTripTicketsServed ?? 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Tiket Terusan (Transit)</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.connectingTicketsServed ?? 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Upgrade Kelas Tiket</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.classUpgradesServed ?? 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Kupon Bagasi Ekstra</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.baggageCouponsIssued ?? 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Penumpang Prioritas & Poin</span>
                  <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
                    {journalStats.priorityPassengersServed ?? 0} org ·{' '}
                    {journalStats.priorityPoints ?? 0} pt
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Uang Sobek Diganti Sopan</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.tornBillsCaught ?? 0}×
                  </span>
                </div>
                <div className="border-t border-[#1e332b]/12 pt-1.5 flex justify-between">
                  <span className="text-[#4a5b53]">Uang Palsu Terdeteksi (UV)</span>
                  <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
                    {journalStats.counterfeitCaught ?? 0}×
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Penumpang Salah Loket Dibantu</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.wrongCounterHelped ?? 0} org
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Gangguan Operasional Ditangani</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.incidentsHandled ?? 0}×
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Kaca Loket Dilap Bersih</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.glassWipesDone ?? 0}×
                  </span>
                </div>
                <div className="border-t border-[#1e332b]/12 pt-1.5 flex justify-between">
                  <span className="text-[#4a5b53]">Sapaan Rekan & Kebersihan</span>
                  <span className="font-mono font-semibold tabular-nums text-[#2b7352]">
                    {(journalStats.cleanerGreetings ?? 0) + (journalStats.coworkerChats ?? 0)}×
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Inspeksi Kepala Stasiun Lulus</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.inspectionsPassed ?? 0}×
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Kucing Stasiun Dielus/Diberi Makan</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.catFedCount ?? 0}×
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Kuis Pengetahuan Stasiun</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.quizCorrect ?? 0}/{journalStats.quizAnswered ?? 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4a5b53]">Keluarga/Rombongan Bertemu</span>
                  <span className="font-mono font-semibold tabular-nums text-[#182620]">
                    {journalStats.lostPersonsReunited ?? 0}×
                  </span>
                </div>
              </div>
            </div>
          )}

          {tab === 'records' && (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-[#c58a2c]/35 bg-[#fbf3e1] px-3 py-2 text-[11px] text-[#593c0f]">
                Catatan otomatis capaian terbaikmu selama bertugas — tersimpan rapi di HP.
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#4a5b53]">
                    <Trophy className="h-3.5 w-3.5 shrink-0 text-[#c58a2c]" />
                    <span>Rekor 1 Shift</span>
                  </div>
                  <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#1e332b]">
                    {rec.maxPassengersInShift} org
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#5e6e66]">
                    {rec.maxPassengersInShift > 0 ? `Diraih: ${rec.maxPassengersDate}` : 'Belum tercatat'}
                  </div>
                </div>

                <div className="rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#4a5b53]">
                    <Wallet className="h-3.5 w-3.5 shrink-0 text-[#2b7352]" />
                    <span>Saldo Tertinggi</span>
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold tabular-nums text-[#2b7352] sm:text-base">
                    {formatRupiah(rec.highestPersonalBalance)}
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#5e6e66]">
                    Diraih: {rec.highestBalanceDate}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#d47c48]/20 text-[#9c4c22]">
                      <Soup className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#182620]">
                        Bakso & Mie Ayam Dimakan
                      </div>
                      <div className="text-[10px] text-[#5b6a63]">
                        Total mangkuk jajan di gerobak area istirahat luar
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-lg font-bold tabular-nums text-[#9c4c22]">
                    {rec.totalBaksoMieBowls} mangkuk
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#4a5b53]">
                    <Flame className="h-3.5 w-3.5 shrink-0 text-[#b85233]" />
                    <span>Streak 100% Terbaik</span>
                  </div>
                  <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#b85233]">
                    {rec.bestAccuracyStreak}×
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#5e6e66]">
                    Saat ini: {rec.currentAccuracyStreak}× beruntun
                  </div>
                </div>

                <div className="rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#4a5b53]">
                    <CalendarCheck2 className="h-3.5 w-3.5 shrink-0 text-[#1e332b]" />
                    <span>Hari Bertugas</span>
                  </div>
                  <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#1e332b]">
                    {Math.max(rec.longestServiceDays, totalShiftsCompleted)} hr
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#5e6e66]">
                    Total shift diselesaikan
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'regulars' && (
            <div className="space-y-2">
              {REGULAR_PROFILES.map((reg) => {
                const rel = regularRelations[reg.id];
                const pct = Math.min(100, rel.affinity % 100 || (rel.level === 5 ? 100 : 0));
                return (
                  <div
                    key={reg.id}
                    className="rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-bold text-[#182620]">
                          <Users className="h-3.5 w-3.5 text-[#2b7352]" />
                          {reg.name}
                        </div>
                        <div className="text-[11px] text-[#52615a]">
                          {reg.roleLabel} · Favorit: {reg.preferredClass} ke{' '}
                          {reg.preferredStationCode}
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold tabular-nums text-[#2b7352]">
                        Lv {rel.level}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#d6ccb8]">
                      <div
                        className="h-full rounded-full bg-[#2b7352]"
                        style={{ width: `${rel.level === 5 ? 100 : Math.max(8, pct)}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] text-[#52615a]">
                      <span>{rel.visits} kunjungan</span>
                      <span>Oleh-oleh: {reg.giftLabel}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'achievements' && (
            <div className="space-y-2">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                      unlocked
                        ? 'border-[#2b7352]/40 bg-[#e6f0eb]'
                        : 'border-[#1e332b]/10 bg-[#ebe2cf]/70 opacity-75'
                    }`}
                  >
                    <Award
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        unlocked ? 'text-[#2b7352]' : 'text-[#848a86]'
                      }`}
                    />
                    <div>
                      <div className="text-xs font-bold text-[#182620] sm:text-sm">
                        {ach.title}
                        <span className="ml-2 font-normal text-[11px] text-[#52615a]">
                          {unlocked ? '· Tercapai' : '· Belum'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#4b5d54]">{ach.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'lost' && (
            <div className="space-y-2">
              {lostFoundHistory.length === 0 ? (
                <div className="rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-4 text-center text-xs text-[#52615a]">
                  Kotak Lost & Found masih kosong. Jika penumpang meninggalkan barang di bibir
                  loket, klik untuk menyimpannya di sini.
                </div>
              ) : (
                lostFoundHistory
                  .slice()
                  .reverse()
                  .map((item) => {
                    const archivable = canArchiveLostItem(item, currentDayOfYear, currentYear);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#1e332b]/12 bg-[#efe6d4] p-3 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Package className="h-4 w-4 shrink-0 text-[#a8523a]" />
                          <div className="min-w-0">
                            <div className="truncate font-bold text-[#182620]">{item.label}</div>
                            <div className="text-[11px] text-[#52615a]">
                              Milik {item.ownerName} · Hari ke-{item.foundDay}
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {archivable && onArchiveLostItem && (
                            <button
                              type="button"
                              onClick={() => onArchiveLostItem(item.id)}
                              className="min-h-[30px] rounded-lg bg-[#1e332b] px-2 text-[10px] font-semibold text-[#e8c373] hover:bg-[#2a453a] active:scale-95"
                            >
                              Arsipkan
                            </button>
                          )}
                          <span
                            className={`font-semibold whitespace-nowrap ${
                              item.returned
                                ? 'text-[#2b7352]'
                                : item.archived
                                  ? 'text-[#52615a]'
                                  : 'text-[#a8523a]'
                            }`}
                          >
                            {item.returned
                              ? 'Kembali'
                              : item.archived
                                ? 'Arsip Pusat'
                                : 'Tersimpan'}
                          </span>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
