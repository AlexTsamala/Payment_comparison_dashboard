const MONTH_NAMES = [
  "იანვარი",
  "თებერვალი",
  "მარტი",
  "აპრილი",
  "მაისი",
  "ივნისი",
  "ივლისი",
  "აგვისტო",
  "სექტემბერი",
  "ოქტომბერი",
  "ნოემბერი",
  "დეკემბერი",
];

/** `YYYY-MM` -> the first day of that month as `YYYY-MM-DD`. */
export function monthToDateString(month: string): string {
  return `${month}-01`;
}

/** `YYYY-MM` -> `[start, endExclusive)` date strings for range filtering. */
export function monthRange(month: string): {
  start: string;
  endExclusive: string;
} {
  const [year, m] = month.split("-").map(Number);
  const nextYear = m === 12 ? year + 1 : year;
  const nextMonth = m === 12 ? 1 : m + 1;
  return {
    start: `${month}-01`,
    endExclusive: `${nextYear}-${String(nextMonth).padStart(2, "0")}-01`,
  };
}

/** Inclusive list of `YYYY-MM` months spanning two `YYYY-MM-DD` dates. */
export function listMonths(minDate: string, maxDate: string): string[] {
  const months: string[] = [];
  let year = Number(minDate.slice(0, 4));
  let month = Number(minDate.slice(5, 7));
  const endYear = Number(maxDate.slice(0, 4));
  const endMonth = Number(maxDate.slice(5, 7));

  while (year < endYear || (year === endYear && month <= endMonth)) {
    months.push(`${year}-${String(month).padStart(2, "0")}`);
    if (month === 12) {
      year += 1;
      month = 1;
    } else {
      month += 1;
    }
  }
  return months;
}

/** `YYYY-MM` -> human label, e.g. "April 2026". */
export function formatMonthLabel(month: string): string {
  const [year, m] = month.split("-").map(Number);
  return `${MONTH_NAMES[m - 1]} ${year}`;
}
