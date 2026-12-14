/**
 * Нормалізує номер телефону до формату +380XXXXXXXXX.
 * Приймає «0671234567», «67 123 45 67», «+38 (067) 123-45-67», «380671234567».
 * Повертає null, якщо це не схоже на український мобільний номер.
 */
export function normalizeUaPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  let national: string | null = null;
  if (digits.length === 12 && digits.startsWith("380")) national = digits.slice(3);
  else if (digits.length === 11 && digits.startsWith("80")) national = digits.slice(2);
  else if (digits.length === 10 && digits.startsWith("0")) national = digits.slice(1);
  else if (digits.length === 9) national = digits;
  if (!national || !/^[3-9]\d{8}$/.test(national)) return null;
  return `+380${national}`;
}

export function formatUaPhone(e164: string): string {
  const n = e164.replace(/^\+380/, "");
  return `+380 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7)}`;
}
