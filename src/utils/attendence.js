export function getDaysInMonth(monthStr) {
  const [year, month] = monthStr.split("-").map(Number); // e.g. "2025-02"
  return new Date(year, month, 0).getDate(); // Returns correct number of days
}
