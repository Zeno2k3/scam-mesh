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

export const bankName = (bin: string): string | null => BANKS[bin] ?? null;
