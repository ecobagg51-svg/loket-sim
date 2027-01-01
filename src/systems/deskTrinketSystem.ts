import type { DeskTrinketDef, DeskTrinketId, DeskTrinketState } from '../types/game';

export const DESK_TRINKETS: DeskTrinketDef[] = [
  {
    id: 'trinket_maneki',
    name: 'Kucing Hoki (Maneki-Neko)',
    subtitle: 'Tangan Melambai & Lonceng Lucu',
    price: 25000,
    description: 'Boneka kucing keramik tradisional pembawa rezeki. Melambaikan tangan perlahan menyambut penumpang.',
    interactionHint: 'Sentuh kepala/tangannya untuk fidgeting menggemaskan.',
    moodBonus: 2,
  },
  {
    id: 'trinket_plant',
    name: 'Pot Sukulen Pastel Mini',
    subtitle: 'Tanaman Segar Tepi Meja',
    price: 20000,
    description: 'Tanaman sukulen hias mini dalam pot keramik pastel, memberi nuansa asri dan sejuk di loket.',
    interactionHint: 'Sentuh daunnya untuk goyangan lembut penyejuk mata.',
    moodBonus: 3,
  },
  {
    id: 'trinket_polaroid',
    name: 'Bingkai Foto Polaroid',
    subtitle: 'Kenangan Momen Favorit',
    price: 30000,
    description: 'Bingkai foto kayu kecil di sudut meja. Menampilkan potret kenangan indah selama bertugas di stasiun.',
    interactionHint: 'Klik untuk mengganti foto dari koleksi Album Foto kamu.',
    moodBonus: 2,
  },
  {
    id: 'trinket_signal',
    name: 'Miniatur Semboyan Stasiun',
    subtitle: 'Semafor Kereta Berputar',
    price: 35000,
    description: 'Replika tiang sinyal semafor mekanik stasiun kuno dengan indikator bendera hijau/merah.',
    interactionHint: 'Klik untuk memutar semafor (Aman / Berhenti).',
    moodBonus: 2,
  },
  {
    id: 'trinket_piggy',
    name: 'Celengan Koin Ayam Jago',
    subtitle: 'Simpan Receh Shift',
    price: 28000,
    description: 'Celengan keramik klasik motif ayam jago. Tempat menyimpan koin receh sisa uang jajan.',
    interactionHint: 'Klik untuk bunyi gemerincing & opsi simpan/ambil koin.',
    moodBonus: 2,
  },
  {
    id: 'trinket_fan',
    name: 'Kipas Anyaman Bambu',
    subtitle: 'Semilir Angin Tradisional',
    price: 18000,
    description: 'Kipas tangan anyaman bambu rapi bersandar di tepi loket. Pengusir gerah saat cuaca siang terik.',
    interactionHint: 'Sentuh untuk mengibaskan kipas dengan suara semilir angin.',
    moodBonus: 2,
  },
  {
    id: 'trinket_snowglobe',
    name: 'Snow Globe Stasiun Uap',
    subtitle: 'Pusaran Salju Gemerlap',
    price: 32000,
    description: 'Bola kaca berisi miniatur lokomotif uap klasik legendaris dan serpihan salju/kilau.',
    interactionHint: 'Goyang bola kaca untuk memutar pusaran salju gemerlap.',
    moodBonus: 3,
  },
  {
    id: 'trinket_diffuser',
    name: 'Diffuser Aromaterapi Mini',
    subtitle: 'Aroma Sereh & Melati',
    price: 40000,
    description: 'Diffuser uap halus dengan lampu LED hangat. Menebarkan keharuman tenang penenang pikiran.',
    interactionHint: 'Klik untuk menghidupkan / mematikan semprotan aroma.',
    moodBonus: 4,
  },
  {
    id: 'trinket_candy',
    name: 'Toples Permen Kaca',
    subtitle: 'Manisnya Permen Kopi & Asem',
    price: 22000,
    description: 'Toples kaca bening berisi butiran permen aneka rasa untuk menyegarkan tenggorokan saat jam sepi.',
    interactionHint: 'Klik untuk mengambil 1 permen manis.',
    moodBonus: 4,
  },
  {
    id: 'trinket_neon',
    name: 'Lampu Neon Mini Meja',
    subtitle: 'Siluet Hangat "OPEN"',
    price: 45000,
    description: 'Lampu akrilik neon mini berpendar hangat. Sangat estetik dan syahdu saat shift sore dan malam.',
    interactionHint: 'Klik untuk menyalakan / mematikan pendaran neon.',
    moodBonus: 3,
  },
  {
    id: 'trinket_sunflower',
    name: 'Sunflower Mini',
    subtitle: 'Bunga Matahari Pot Pastel',
    price: 25000,
    description: 'Bunga matahari mini berkelopak kuning cerah dalam pot keramik terakota pastel yang bikin suasana loket makin ceria.',
    interactionHint: 'Sentuh untuk menggoyang bunga kiri-kanan pelan.',
    moodBonus: 3,
  },
];

export function getTrinketDef(id: DeskTrinketId | null | undefined): DeskTrinketDef | undefined {
  if (!id) return undefined;
  return DESK_TRINKETS.find((t) => t.id === id);
}

export function createDefaultTrinketState(): DeskTrinketState {
  return {
    diffuserActive: false,
    neonActive: false,
    piggySavings: 0,
    candyCount: 5,
    polaroidPhotoIndex: 0,
  };
}
