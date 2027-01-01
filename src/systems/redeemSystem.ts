import type { DeskTrinketId } from '../types/game';

export interface RedeemReward {
  personalBalance?: number;
  breakFoodVouchers?: number;
  deliveryVouchers?: number;
  trinketId?: DeskTrinketId;
  summaryLabel: string;
}

export interface RedeemCodeDef {
  code: string;
  title: string;
  reward: RedeemReward;
}

/**
 * Daftar kode redeem terpisah dari logika item/saldo inti.
 * Menghapus atau menonaktifkan kode di sini tidak akan menghilangkan
 * hadiah yang sudah diklaim di SaveData pemain.
 */
export const REDEEM_CODES: Readonly<Record<string, RedeemCodeDef>> = {
  SUNFLOWER3JT: {
    code: 'SUNFLOWER3JT',
    title: 'Paket Apresiasi Sunflower',
    reward: {
      personalBalance: 3000000,
      breakFoodVouchers: 5,
      deliveryVouchers: 5,
      trinketId: 'trinket_sunflower',
      summaryLabel: 'Rp3.000.000 + 5 Voucher Makan + 5 Voucher Pesan Antar + Sunflower Mini',
    },
  },
};

export function normalizeRedeemCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export type RedeemValidationResult =
  | { ok: true; def: RedeemCodeDef }
  | { ok: false; reason: 'empty' | 'already_claimed' | 'invalid'; message: string };

export function validateRedeemCode(
  rawCode: string,
  alreadyRedeemed: string[],
): RedeemValidationResult {
  const code = normalizeRedeemCode(rawCode);
  if (!code) {
    return {
      ok: false,
      reason: 'empty',
      message: 'Masukkan kode redeem terlebih dahulu.',
    };
  }
  const normalizedOwned = new Set(alreadyRedeemed.map(normalizeRedeemCode));
  const def = REDEEM_CODES[code];
  if (!def) {
    return {
      ok: false,
      reason: 'invalid',
      message: 'Kode redeem tidak valid atau sudah tidak berlaku.',
    };
  }
  if (normalizedOwned.has(code)) {
    return {
      ok: false,
      reason: 'already_claimed',
      message: 'Kode ini sudah pernah kamu klaim.',
    };
  }
  return { ok: true, def };
}
