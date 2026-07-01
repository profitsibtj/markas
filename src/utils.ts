// Helpers for Indonesian calendar logic

export const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember"
];

export const DAYS_SHORT_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/**
 * Generates an array representing the calendar grid for a given year and month.
 * Includes padding days from the previous and next month.
 */
export function generateCalendarDays(year: number, month: number) {
  const days = [];
  
  // First day of the target month
  const firstDayOfMonth = new Date(year, month, 1);
  // Total days in the target month
  const totalDays = new Date(year, month + 1, 0).getDate();
  
  // Day of the week of the first day (0 = Sunday, 1 = Monday, etc.)
  const startDayOfWeek = firstDayOfMonth.getDay();
  
  // Days in the previous month
  const prevMonthTotalDays = new Date(year, month, 0).getDate();
  
  // Add trailing days from the previous month
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const prevDay = prevMonthTotalDays - i;
    const prevMonthIndex = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    days.push({
      day: prevDay,
      month: prevMonthIndex,
      year: prevYear,
      isCurrentMonth: false,
      dateString: formatDateString(prevYear, prevMonthIndex, prevDay)
    });
  }
  
  // Add days of the current month
  for (let i = 1; i <= totalDays; i++) {
    days.push({
      day: i,
      month: month,
      year: year,
      isCurrentMonth: true,
      dateString: formatDateString(year, month, i)
    });
  }
  
  // Add leading days from the next month to fill a 6-week grid (42 days)
  const remainingCells = 42 - days.length;
  for (let i = 1; i <= remainingCells; i++) {
    const nextMonthIndex = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    days.push({
      day: i,
      month: nextMonthIndex,
      year: nextYear,
      isCurrentMonth: false,
      dateString: formatDateString(nextYear, nextMonthIndex, i)
    });
  }
  
  return days;
}

/**
 * Pad a number with leading zeroes
 */
export function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * Format year, month, day into standard YYYY-MM-DD
 */
export function formatDateString(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

/**
 * Formats a YYYY-MM-DD date string to Indonesian human readable format
 */
export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  
  return `${day} ${MONTH_NAMES_ID[month]} ${year}`;
}

/**
 * Formats a date range into Indonesian format nicely (e.g. "12 - 15 Juni 2026")
 */
export function formatIndonesianRange(startStr: string, endStr: string): string {
  if (!startStr) return "";
  if (!endStr || startStr === endStr) {
    return formatIndonesianDate(startStr);
  }
  
  const startParts = startStr.split("-");
  const endParts = endStr.split("-");
  
  if (startParts.length !== 3 || endParts.length !== 3) {
    return `${formatIndonesianDate(startStr)} - ${formatIndonesianDate(endStr)}`;
  }
  
  const sY = startParts[0];
  const sM = parseInt(startParts[1], 10) - 1;
  const sD = parseInt(startParts[2], 10);
  
  const eY = endParts[0];
  const eM = parseInt(endParts[1], 10) - 1;
  const eD = parseInt(endParts[2], 10);
  
  if (sY === eY) {
    if (sM === eM) {
      return `${sD} - ${eD} ${MONTH_NAMES_ID[sM]} ${sY}`;
    } else {
      return `${sD} ${MONTH_NAMES_ID[sM]} - ${eD} ${MONTH_NAMES_ID[eM]} ${sY}`;
    }
  }
  
  return `${sD} ${MONTH_NAMES_ID[sM]} ${sY} - ${eD} ${MONTH_NAMES_ID[eM]} ${eY}`;
}

/**
 * Check if a specific date (YYYY-MM-DD) falls within an event's start and end date range.
 */
export function isEventOnDate(dateString: string, startDate: string, endDate: string): boolean {
  if (!dateString || !startDate) return false;
  const actualEnd = endDate || startDate;
  return dateString >= startDate && dateString <= actualEnd;
}
