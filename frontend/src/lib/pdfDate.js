// lib/pdfDate.js
// ONE date formatter for every downloaded document (PR / PO / RFQ PDFs, RFQ Excel,
// Procurement Report PDF + Excel). Output is always DD/MM/YYYY — the format the app
// shows on screen.
//
// Why this exists: each document used to have its own copy that handed any
// non-ISO text to `new Date(text)`. Browsers read "01/12/2026" month-first (US), so a
// Date Required stored as 1 Dec 2026 printed as "12/01/2026". This helper NEVER asks
// the browser to guess: day-first text stays day-first, ISO dates are reordered, and
// anything else (e.g. "ASAP") prints exactly as typed. Stored values are untouched.
const pad = (n) => String(n).padStart(2, "0");

export function formatPdfDate(v) {
  if (v == null || v === "") return "";

  // A real Date (e.g. "today"): use its own local day / month / year.
  if (v instanceof Date) {
    return isNaN(v.getTime()) ? "" : `${pad(v.getDate())}/${pad(v.getMonth() + 1)}/${v.getFullYear()}`;
  }

  const s = String(v).trim();

  // ISO from the database / date pickers: 2026-12-01 or 2026-12-01T…  → 01/12/2026.
  // (Same rule as the on-screen fmtDate, so the PDF matches the screen.)
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;

  // Already day-first, as the app stores typed/picked dates: 1/12/2026, 01-12-2026,
  // 01.12.2026 → 01/12/2026. Never swapped. Only exact, valid calendar dates match;
  // anything with extra text falls through and prints as typed.
  const dmy = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (dmy) {
    const d = Number(dmy[1]), m = Number(dmy[2]), y = Number(dmy[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= new Date(y, m, 0).getDate()) return `${pad(d)}/${pad(m)}/${y}`;
  }

  // Free text ("ASAP", "End of Dec", …): print exactly as entered.
  return s;
}

// Today's date for documents, DD/MM/YYYY.
export const pdfToday = () => formatPdfDate(new Date());
