/**
 * Returns true during the Christmas and New Year holiday season
 * (December 1 through January 7, inclusive).
 */
export function isFestiveSeason(date: Date = new Date()): boolean {
  const month = date.getMonth(); // 0 = January, 11 = December
  const day = date.getDate();
  return month === 11 || (month === 0 && day <= 7);
}
