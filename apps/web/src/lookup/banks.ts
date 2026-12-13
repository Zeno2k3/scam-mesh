/** NAPAS BINs of common Vietnamese banks, used only to label a VietQR code. Not exhaustive. */
export const BANKS: Record<string, string> = {
  '970436': 'Vietcombank',
  '970415': 'VietinBank',
  '970418': 'BIDV',
  '970405': 'Agribank',
  '970407': 'Techcombank',
  '970422': 'MB Bank',
  '970416': 'ACB',
  '970432': 'VPBank',
  '970423': 'TPBank',
  '970403': 'Sacombank',
  '970437': 'HDBank',
  '970441': 'VIB',
  '970443': 'SHB',
  '970448': 'OCB',
  '970426': 'MSB',
  '970440': 'SeABank',
  '970449': 'LPBank',
  '970431': 'Eximbank',
};

/** Picker entries: monogram tiles in neutral colours (real logos are trademarks and are not bundled). */
export const BANK_LIST: { bin: string; name: string; mono: string; color: string }[] = [
  { bin: '970436', name: 'Vietcombank', mono: 'VCB', color: 'bg-emerald-700' },
  { bin: '970415', name: 'VietinBank', mono: 'CTG', color: 'bg-sky-700' },
  { bin: '970418', name: 'BIDV', mono: 'BIDV', color: 'bg-teal-700' },
  { bin: '970405', name: 'Agribank', mono: 'AGR', color: 'bg-rose-700' },
  { bin: '970407', name: 'Techcombank', mono: 'TCB', color: 'bg-red-600' },
  { bin: '970422', name: 'MB Bank', mono: 'MB', color: 'bg-indigo-700' },
  { bin: '970416', name: 'ACB', mono: 'ACB', color: 'bg-blue-700' },
  { bin: '970432', name: 'VPBank', mono: 'VPB', color: 'bg-green-700' },
  { bin: '970423', name: 'TPBank', mono: 'TPB', color: 'bg-violet-700' },
  { bin: '970403', name: 'Sacombank', mono: 'STB', color: 'bg-cyan-700' },
  { bin: '970437', name: 'HDBank', mono: 'HDB', color: 'bg-orange-700' },
  { bin: '970441', name: 'VIB', mono: 'VIB', color: 'bg-fuchsia-700' },
  { bin: '970443', name: 'SHB', mono: 'SHB', color: 'bg-amber-700' },
  { bin: '970448', name: 'OCB', mono: 'OCB', color: 'bg-lime-700' },
  { bin: '970426', name: 'MSB', mono: 'MSB', color: 'bg-pink-700' },
  { bin: '970440', name: 'SeABank', mono: 'SEA', color: 'bg-slate-700' },
  { bin: '970449', name: 'LPBank', mono: 'LPB', color: 'bg-yellow-700' },
  { bin: '970431', name: 'Eximbank', mono: 'EIB', color: 'bg-blue-800' },
];

export const bankName = (bin: string): string | null => BANKS[bin] ?? null;
