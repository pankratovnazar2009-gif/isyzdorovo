/** Дата YYYY-MM-DD на n днів раніше (без часових поясів — працюємо з календарними датами). */
export function previousDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const t = Date.UTC(y ?? 2000, (m ?? 1) - 1, d ?? 1) - days * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}
