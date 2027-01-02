import type { ShopItem } from '../types/game';

export const SHOP_ITEMS: ShopItem[] = [
  // Functional Upgrades
  {
    id: 'printer_fast',
    name: 'Printer Thermal Cepat',
    category: 'upgrade',
    price: 650000,
    effectLabel: 'Cetak lebih responsif',
    description: 'Mengurangi jeda cetak tiket dengan suara thermal halus.',
  },
  {
    id: 'qris_turbo',
    name: 'Koneksi QRIS Kilat',
    category: 'upgrade',
    price: 800000,
    effectLabel: 'Verifikasi 1 detik',
    description: 'Sinyal pembayaran QRIS terkonfirmasi jauh lebih cepat.',
  },
  {
    id: 'cash_counter',
    name: 'Mesin Hitung Uang',
    category: 'upgrade',
    price: 950000,
    effectLabel: 'Panduan pecahan otomatis',
    description: 'Menampilkan saran pecahan kembalian tepat di panel laci.',
  },
  {
    id: 'ergo_chair',
    name: 'Kursi Ergonomis',
    category: 'upgrade',
    price: 1200000,
    effectLabel: 'Bonus gaji +Rp150rb/bln',
    description: 'Bekerja lebih nyaman sepanjang shift pagi hingga malam.',
  },

  // Personal 3D Desk Decorations
  {
    id: 'decor_cactus',
    name: 'Pot Kaktus Mini',
    category: 'decor',
    price: 250000,
    effectLabel: 'Tampil di meja 3D',
    description: 'Pot terakota kecil hijau segar di sudut meja kanan.',
  },
  {
    id: 'decor_mug',
    name: 'Mug Kopi Custom',
    category: 'decor',
    price: 300000,
    effectLabel: 'Tampil di meja 3D',
    description: 'Mug keramik hijau tua klasik dengan aksen kuningan.',
  },
  {
    id: 'decor_frame',
    name: 'Bingkai Foto Kecil',
    category: 'decor',
    price: 350000,
    effectLabel: 'Tampil di meja 3D',
    description: 'Foto pemandangan pegunungan Jawa di samping monitor.',
  },
  {
    id: 'decor_lamp',
    name: 'Lampu Meja Hangat',
    category: 'decor',
    price: 450000,
    effectLabel: 'Tampil di meja 3D',
    description: 'Lampu baca klasik kuningan dengan cahaya hangat sore-malam.',
  },
];

export function getRupiahBreakdown(amount: number): Array<{ nominal: number; count: number }> {
  const denoms = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500];
  let rem = Math.max(0, Math.round(amount));
  const result: Array<{ nominal: number; count: number }> = [];
  for (const d of denoms) {
    const count = Math.floor(rem / d);
    if (count > 0) {
      result.push({ nominal: d, count });
      rem -= count * d;
    }
  }
  return result;
}
