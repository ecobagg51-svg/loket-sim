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

  // Reserve a guaranteed solvable zone for all requested requirements independently
  const reserved = new Set<string>();
  const needsFacing = requirements.includes('facing');
  const needsToilet = requirements.includes('near_toilet');
  const needsOutlet = requirements.includes('near_outlet');
  const needsAwayFromDoor = requirements.includes('away_from_door');
  const needsAdjacent = requirements.includes('adjacent');

  if (needsFacing) {
    const cols: SeatCol[] = neededCount <= 2 ? ['A', 'B'] : SEAT_COLS;
    const facingRows = needsToilet ? [4, 5] : [2, 3];
    facingRows.forEach((r) => cols.forEach((c) => reserved.add(`${r}${c}`)));
  }
  if (needsToilet) {
    [5, 6].forEach((r) => SEAT_COLS.forEach((c) => reserved.add(`${r}${c}`)));
    if (needsAwayFromDoor) {
      SEAT_COLS.forEach((c) => reserved.add(`4${c}`));
    }
  }
  if (needsOutlet) {
    [3, 5].forEach((r) => SEAT_COLS.forEach((c) => reserved.add(`${r}${c}`)));
  }
  if (needsAwayFromDoor || needsAdjacent || reserved.size === 0) {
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
  if (open.length === 0 || count <= 0) return [];

  const targetCount = Math.min(count, open.length);
  const needsFacing = requirements.includes('facing');
  const needsAdjacent = requirements.includes('adjacent');
  const needsOutlet = requirements.includes('near_outlet');
  const needsToilet = requirements.includes('near_toilet');
  const needsAwayFromDoor = requirements.includes('away_from_door');
  const needsForward = requirements.includes('forward');

  const pool = needsAwayFromDoor ? open.filter((s) => !s.nearDoor) : open;
  const workingPool = pool.length >= targetCount ? pool : open;

  const scoreSeat = (seat: CoachSeat): number => {
    let sc = 0;
    if (needsOutlet && seat.hasOutlet) sc += 8;
    if (needsToilet && seat.nearToilet) sc += 8;
    if (needsAwayFromDoor && !seat.nearDoor) sc += 8;
    if (needsForward && layout.direction === 'maju' && seat.row <= 4) sc += 2;
    if (seat.row === 3 || seat.row === 4) sc += 1;
    return sc;
  };

  const candidates: string[][] = [];
  const pushUnique = (seats: CoachSeat[]) => {
    if (seats.length !== targetCount) return;
    const ids = seats.map((s) => s.id);
    if (new Set(ids).size === targetCount) {
      candidates.push(ids);
    }
  };

  if (needsFacing && targetCount >= 2) {
    const orderedPairs = needsToilet
      ? [...layout.facingPairs].sort((a, b) => (b.includes(5) ? 1 : 0) - (a.includes(5) ? 1 : 0))
      : layout.facingPairs;

    for (const [rA, rB] of orderedPairs) {
      for (const reverseCols of [false, true]) {
        const pairSeats = workingPool
          .filter((s) => s.row === rA || s.row === rB)
          .sort((a, b) => {
            const ca = SEAT_COLS.indexOf(a.col);
            const cb = SEAT_COLS.indexOf(b.col);
            const colOrder = reverseCols ? cb - ca : ca - cb;
            return colOrder || a.row - b.row;
          });
        if (pairSeats.length >= targetCount) {
          const seatsA = pairSeats.filter((s) => s.row === rA);
          const seatsB = pairSeats.filter((s) => s.row === rB);
          if (seatsA.length > 0 && seatsB.length > 0) {
            const chosen: CoachSeat[] = [seatsA[0], seatsB[0]];
            for (const s of pairSeats) {
              if (chosen.length >= targetCount) break;
              if (!chosen.some((c) => c.id === s.id)) {
                chosen.push(s);
              }
            }
            pushUnique(chosen);
          }
        }
      }
    }
  }

  if (needsAdjacent && targetCount > 1) {
    const preferredRows = Array.from(
      new Set([
        ...(needsToilet ? [5, 6] : []),
        ...(needsOutlet ? [3, 5, 1] : []),
        ...(needsAwayFromDoor ? [3, 4, 2, 5] : []),
        3,
        4,
        2,
        5,
        1,
        6,
      ]),
    );

    for (const r of preferredRows) {
      const rowSeats = workingPool
        .filter((s) => s.row === r)
        .sort((a, b) => SEAT_COLS.indexOf(a.col) - SEAT_COLS.indexOf(b.col));
      if (rowSeats.length >= targetCount) {
        for (let start = 0; start <= rowSeats.length - targetCount; start += 1) {
          const slice = rowSeats.slice(start, start + targetCount);
          const contiguous = slice.every(
            (s, idx) =>
              idx === 0 ||
              SEAT_COLS.indexOf(s.col) - SEAT_COLS.indexOf(slice[idx - 1].col) === 1,
          );
          if (contiguous) pushUnique(slice);
        }
        pushUnique(rowSeats.slice(0, targetCount));
      }
    }

    const rowPairs: Array<[number, number]> = needsToilet
      ? [
          [4, 5],
          [5, 6],
          [3, 4],
          [2, 3],
          [1, 2],
        ]
      : [
          [3, 4],
          [4, 5],
          [2, 3],
          [5, 6],
          [1, 2],
        ];
    for (const [r1, r2] of rowPairs) {
      for (const reverseCols of [false, true]) {
        const pair = workingPool
          .filter((s) => s.row === r1 || s.row === r2)
          .sort((a, b) => {
            const ca = SEAT_COLS.indexOf(a.col);
            const cb = SEAT_COLS.indexOf(b.col);
            const colOrder = reverseCols ? cb - ca : ca - cb;
            return colOrder || a.row - b.row;
          });
        if (pair.length >= targetCount) {
          pushUnique(pair.slice(0, targetCount));
        }
      }
    }
  }

  const scoredPool = [...workingPool].sort((a, b) => {
    const diff = scoreSeat(b) - scoreSeat(a);
    if (diff !== 0) return diff;
    return a.row - b.row || a.col.localeCompare(b.col);
  });
  const pointPick: CoachSeat[] = [];
  if (needsOutlet) {
    const outletSeat = scoredPool.find((s) => s.hasOutlet && !pointPick.includes(s));
    if (outletSeat) pointPick.push(outletSeat);
  }
  if (needsToilet) {
    const toiletSeat = scoredPool.find((s) => s.nearToilet && !pointPick.includes(s));
    if (toiletSeat) pointPick.push(toiletSeat);
  }
  for (const s of scoredPool) {
    if (pointPick.length >= targetCount) break;
    if (!pointPick.includes(s)) pointPick.push(s);
  }
  pushUnique(pointPick);
  pushUnique(scoredPool.slice(0, targetCount));

  let bestCandidate: string[] =
    candidates[0] ?? scoredPool.slice(0, targetCount).map((s) => s.id);
  let bestMissingCount = Number.POSITIVE_INFINITY;
  let bestScoreSum = -1;

  for (const cand of candidates) {
    const res = validateSeatSelection(cand, layout, targetCount, requirements);
    const scoreSum = cand.reduce((sum, id) => {
      const seat = open.find((s) => s.id === id);
      return sum + (seat ? scoreSeat(seat) : 0);
    }, 0);
    if (res.ok) {
      return cand;
    }
    if (
      res.missing.length < bestMissingCount ||
      (res.missing.length === bestMissingCount && scoreSum > bestScoreSum)
    ) {
      bestMissingCount = res.missing.length;
      bestScoreSum = scoreSum;
      bestCandidate = cand;
    }
  }

  return bestCandidate;
}
