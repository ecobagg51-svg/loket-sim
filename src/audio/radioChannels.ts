import type { DeskLampColorId, RadioChannelId } from '../types/game';

export interface RadioChannelDef {
  id: RadioChannelId;
  name: string;
  subtitle: string;
  intervalMs: number;
  filterHz: number;
  oscType: OscillatorType;
  chords: number[][];
  withRainTexture?: boolean;
  isAmbientOnly?: boolean;
}

export const RADIO_CHANNELS: RadioChannelDef[] = [
  {
    id: 'akustik',
    name: 'Akustik Santai',
    subtitle: 'Petikan gitar hangat & tenang',
    intervalMs: 640,
    filterHz: 1100,
    oscType: 'triangle',
    chords: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66, 392.0],
    ],
  },
  {
    id: 'lofi_rain',
    name: 'Lo-Fi Hujan',
    subtitle: 'Akord hangat + tekstur rintik halus',
    intervalMs: 780,
    filterHz: 680,
    oscType: 'sine',
    withRainTexture: true,
    chords: [
      [233.08, 293.66, 349.23, 440.0],
      [196.0, 233.08, 293.66, 349.23],
      [155.56, 233.08, 293.66, 349.23],
      [174.61, 220.0, 261.63, 329.63],
    ],
  },
  {
    id: 'keroncong',
    name: 'Keroncong Ringan',
    subtitle: 'Irama petikan cak-cuk bernuansa lokal',
    intervalMs: 460,
    filterHz: 1350,
    oscType: 'triangle',
    chords: [
      [293.66, 369.99, 440.0, 369.99],
      [246.94, 293.66, 369.99, 440.0],
      [196.0, 293.66, 369.99, 293.66],
      [220.0, 277.18, 329.63, 440.0],
    ],
  },
  {
    id: 'kereta_hujan',
    name: 'Suara Kereta & Hujan',
    subtitle: 'Ambient rel malam & rintik hujan tanpa musik',
    intervalMs: 360,
    filterHz: 480,
    oscType: 'sine',
    withRainTexture: true,
    isAmbientOnly: true,
    chords: [[0]],
  },
];

export interface DeskLampPreset {
  id: DeskLampColorId;
  name: string;
  lightHex: number;
  emissiveHex: number;
  intensityMul: number;
  swatchHex: string;
}

export const DESK_LAMP_PRESETS: DeskLampPreset[] = [
  {
    id: 'warm',
    name: 'Warm Yellow',
    lightHex: 0xffcb78,
    emissiveHex: 0xffd27a,
    intensityMul: 1.0,
    swatchHex: '#ffcb78',
  },
  {
    id: 'neutral',
    name: 'Putih Netral',
    lightHex: 0xf4f7fb,
    emissiveHex: 0xeaf0f6,
    intensityMul: 1.08,
    swatchHex: '#eef3f8',
  },
  {
    id: 'cozy',
    name: 'Redup Cozy',
    lightHex: 0xff9b52,
    emissiveHex: 0xd9793a,
    intensityMul: 0.65,
    swatchHex: '#e68c4c',
  },
];

export function getRadioChannel(id?: string): RadioChannelDef {
  return RADIO_CHANNELS.find((c) => c.id === id) ?? RADIO_CHANNELS[0];
}

export function getDeskLampPreset(id?: string): DeskLampPreset {
  return DESK_LAMP_PRESETS.find((p) => p.id === id) ?? DESK_LAMP_PRESETS[0];
}

export function nextRadioChannelId(id?: RadioChannelId): RadioChannelId {
  const idx = RADIO_CHANNELS.findIndex((c) => c.id === id);
  return RADIO_CHANNELS[(idx + 1) % RADIO_CHANNELS.length].id;
}

export function nextDeskLampColorId(id?: DeskLampColorId): DeskLampColorId {
  const idx = DESK_LAMP_PRESETS.findIndex((p) => p.id === id);
  return DESK_LAMP_PRESETS[(idx + 1) % DESK_LAMP_PRESETS.length].id;
}
