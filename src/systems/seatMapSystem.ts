import type {
  SeatDirection,
  SeatRequirement,
  TrainClass,
} from '../types/game';

export type SeatCol = 'A' | 'B' | 'C' | 'D';

export interface CoachSeat {
  id: string; // e.g. "2A"
  row: number; // 1..6
  col: SeatCol;
  occupied: boolean;
  hasOutlet: boolean;
  nearToilet: boolean;
  nearDoor: boolean;
}

export interface CoachLayout {
  coachCode: string; // e.g. "EKO-1"
  trainClass: TrainClass;
  direction: SeatDirection;
  rows: number;
  cols: SeatCol[];
  doorRows: number[];
  toiletRows: number[];
  outletRows: number[];
  facingPairs: Array<[number, number]>; // rows that face each other
  seats: CoachSeat[];
}

export const SEAT_COLS: SeatCol[] = ['A', 'B', 'C', 'D'];
export const COACH_ROWS = 6;
export const DOOR_ROWS = [1, 6];
export const TOILET_ROWS = [6];
export const OUTLET_ROWS = [1, 3, 5];
export const FACING_PAIRS: Array<[number, number]> = [
  [2, 3],
  [4, 5],
];

export const SEAT_REQUIREMENT_LABELS: Record<SeatRequirement, string> = {
  adjacent: 'Bersebelahan',
  facing: 'Berhadapan',
  forward: 'Searah laju kereta',
  near_outlet: 'Dekat colokan',
  near_toilet: 'Dekat toilet',
  away_from_door: 'Jauh dari pintu',
};

export function formatSeatRequirementLabel(req: SeatRequirement): string {
  return SEAT_REQUIREMENT_LABELS[req];
}

function seededRand(seed: number): () => number {
  let s = Math.abs(Math.floor(seed)) || 1337;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function getCoachPrefix(trainClass: TrainClass): string {
  if (trainClass === 'Eksekutif') return 'EKS';
  if (trainClass === 'Bisnis') return 'BIS';
  return 'EKO';
}

export function buildCoachLayout(
  trainClass: TrainClass,
  direction: SeatDirection,
  seed: number,
  neededCount: number,
  requirements: SeatRequirement[],
): CoachLayout {
  const rand = seededRand(seed);
  const coachNum = 1 + Math.floor(rand() * 3);
  const coachCode = `${getCoachPrefix(trainClass)}-${coachNum}`;

  // Reserve a guaranteed solvable zone based on the passenger's request
  const reserved = new Set<string>();
  const needsFacing = requirements.includes('facing');
  const needsToilet = requirements.includes('near_toilet');
  const needsOutlet = requirements.includes('near_outlet');
  const needsAwayFromDoor = requirements.includes('away_from_door');

  if (needsFacing) {
    // Rows 2-3 left or right block
    const cols: SeatCol[] = neededCount <= 4 ? ['A', 'B'] : ['A', 'B', 'C'];
    [2, 3].forEach((r) => cols.forEach((c) => reserved.add(`${r}${c}`)));
  } else if (needsToilet) {
    [5, 6].forEach((r) => SEAT_COLS.forEach((c) => reserved.add(`${r}${c}`)));
  } else if (needsOutlet) {
    [3, 5].forEach((r) => SEAT_COLS.forEach((c) => reserved.add(`${r}${c}`)));
  } else if (needsAwayFromDoor) {
    [3, 4].forEach((r) => SEAT_COLS.forEach((c) => reserved.add(`${r}${c}`)));
  } else {
    // Always keep row 3 & 4 mostly open for comfortable group/adjacent picking
    [3, 4].forEach((r) => SEAT_COLS.forEach((c) => reserved.add(`${r}${c}`)));
  }

  const seats: CoachSeat[] = [];
  for (let row = 1; row <= COACH_ROWS; row += 1) {
    for (const col of SEAT_COLS) {
      const id = `${row}${col}`;
      const isWindow = col === 'A' || col === 'D';
      const hasOutlet = OUTLET_ROWS.includes(row) && isWindow;
      const nearToilet = TOILET_ROWS.includes(row) || row === 5;
      const nearDoor = DOOR_ROWS.includes(row);
      const occupied = reserved.has(id) ? false : rand() < 0.32;

      seats.push({
        id,
        row,
        col,
        occupied,
        hasOutlet,
        nearToilet,
        nearDoor,
      });
    }
  }

  return {
    coachCode,
    trainClass,
    direction,
    rows: COACH_ROWS,
    cols: SEAT_COLS,
    doorRows: DOOR_ROWS,
    toiletRows: TOILET_ROWS,
    outletRows: OUTLET_ROWS,
    facingPairs: FACING_PAIRS,
    seats,
  };
}

export function formatSelectedSeatsLabel(coachCode: string, seats: string[]): string {
  if (seats.length === 0) return `${coachCode} / Belum dipilih`;
  const sorted = [...seats].sort((a, b) => {
    const ra = parseInt(a, 10);
    const rb = parseInt(b, 10);
    if (ra !== rb) return ra - rb;
    return a.slice(-1).localeCompare(b.slice(-1));
  });
  return `${coachCode} / ${sorted.join(', ')}`;
}

function parseSeat(id: string): { row: number; colIdx: number; col: SeatCol } {
  const row = parseInt(id, 10);
  const col = id.slice(-1) as SeatCol;
  return { row, col, colIdx: SEAT_COLS.indexOf(col) };
}

function checkAdjacent(selected: string[]): boolean {
  if (selected.length <= 1) return true;
  const parsed = selected.map(parseSeat);
  // Group by row; each row's seats should be contiguous, and multi-row groups should use adjacent rows
  const rows = Array.from(new Set(parsed.map((p) => p.row))).sort((a, b) => a - b);
  for (let i = 1; i < rows.length; i += 1) {
    if (rows[i] - rows[i - 1] > 1) return false;
  }
  for (const r of rows) {
    const cols = parsed
      .filter((p) => p.row === r)
      .map((p) => p.colIdx)
      .sort((a, b) => a - b);
    for (let i = 1; i < cols.length; i += 1) {
      if (cols[i] - cols[i - 1] > 1) return false;
    }
  }
  // If split across 2 rows, ensure there's column overlap so group feels together
  if (rows.length >= 2) {
    const r0 = new Set(parsed.filter((p) => p.row === rows[0]).map((p) => p.colIdx));
    const r1 = parsed.filter((p) => p.row === rows[1]).map((p) => p.colIdx);
    return r1.some((c) => r0.has(c));
  }
  return true;
}

function checkFacing(selected: string[], pairs: Array<[number, number]>): boolean {
  if (selected.length < 2) return true;
  const rows = new Set(selected.map((s) => parseSeat(s).row));
  return pairs.some(([rA, rB]) => rows.has(rA) && rows.has(rB));
}

export interface SeatValidationResult {
  ok: boolean;
  countOk: boolean;
  missing: SeatRequirement[];
  message: string;
}

export function validateSeatSelection(
  selectedSeats: string[],
  layout: CoachLayout,
  requiredCount: number,
  requirements: SeatRequirement[] = [],
): SeatValidationResult {
  const countOk = selectedSeats.length === requiredCount;
  const missing: SeatRequirement[] = [];
  const seatObjs = selectedSeats
    .map((id) => layout.seats.find((s) => s.id === id))
    .filter((s): s is CoachSeat => Boolean(s));

  if (countOk) {
    for (const req of requirements) {
      if (req === 'adjacent' && !checkAdjacent(selectedSeats)) {
        missing.push(req);
      } else if (req === 'facing' && !checkFacing(selectedSeats, layout.facingPairs)) {
        missing.push(req);
      } else if (req === 'forward' && layout.direction !== 'maju') {
        // When train is heading maju, all forward-facing rows (or front half rows 1..4) satisfy nicely
        // If train direction is mundur, allow rows 1..3 as prioritized option or warn if not matching
        missing.push(req);
      } else if (req === 'near_outlet' && !seatObjs.some((s) => s.hasOutlet)) {
        missing.push(req);
      } else if (req === 'near_toilet' && !seatObjs.some((s) => s.nearToilet)) {
        missing.push(req);
      } else if (req === 'away_from_door' && seatObjs.some((s) => s.nearDoor)) {
        missing.push(req);
      }
    }
  }

  const ok = countOk && missing.length === 0;
  let message = 'Kursi sesuai permintaan!';
  if (!countOk) {
    message = `Pilih ${requiredCount} kursi (terpilih ${selectedSeats.length}).`;
  } else if (missing.length > 0) {
    message = `Belum memenuhi: ${missing.map(formatSeatRequirementLabel).join(', ')}.`;
  }
  return { ok, countOk, missing, message };
}

export function pickSuggestedSeats(
  layout: CoachLayout,
  count: number,
  requirements: SeatRequirement[] = [],
): string[] {
  const open = layout.seats.filter((s) => !s.occupied);
  if (open.length === 0) return [];

  const needsFacing = requirements.includes('facing');
  if (needsFacing) {
    for (const [rA, rB] of layout.facingPairs) {
      const pairSeats = open
        .filter((s) => s.row === rA || s.row === rB)
        .sort((a, b) => a.col.localeCompare(b.col) || a.row - b.row);
      if (pairSeats.length >= count) {
        return pairSeats.slice(0, count).map((s) => s.id);
      }
    }
  }

  const scored = [...open].sort((a, b) => {
    const score = (seat: CoachSeat) => {
      let sc = 0;
      if (requirements.includes('near_outlet') && seat.hasOutlet) sc += 4;
      if (requirements.includes('near_toilet') && seat.nearToilet) sc += 4;
      if (requirements.includes('away_from_door') && !seat.nearDoor) sc += 4;
      if (seat.row === 3 || seat.row === 4) sc += 1;
      return sc;
    };
    const diff = score(b) - score(a);
    if (diff !== 0) return diff;
    return a.row - b.row || a.col.localeCompare(b.col);
  });

  if (requirements.includes('adjacent') && count > 1) {
    // Prefer contiguous seats starting from best scored seat
    const rows = [3, 4, 2, 5, 1, 6];
    for (const r of rows) {
      const rowOpen = open.filter((s) => s.row === r).sort((a, b) => a.col.localeCompare(b.col));
      if (rowOpen.length >= count) {
        return rowOpen.slice(0, count).map((s) => s.id);
      }
    }
    // Split across two adjacent rows
    for (let r = 2; r < COACH_ROWS; r += 1) {
      const pair = open.filter((s) => s.row === r || s.row === r + 1);
      if (pair.length >= count) {
        const sorted = pair.sort((a, b) => {
          const ca = SEAT_COLS.indexOf(a.col);
          const cb = SEAT_COLS.indexOf(b.col);
          return ca - cb || a.row - b.row;
        });
        return sorted.slice(0, count).map((s) => s.id);
      }
    }
  }

  return scored.slice(0, count).map((s) => s.id);
}
