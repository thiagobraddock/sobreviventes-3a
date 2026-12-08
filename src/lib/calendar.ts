import type { Meeting } from "./types";

export function getToday() {
  return new Date().toISOString().split("T")[0];
}

export function yearOf(date: string) {
  return Number(date.slice(0, 4));
}

export function monthIndexOf(date: string) {
  return Number(date.slice(5, 7)) - 1;
}

export function toDate(date: string) {
  return new Date(date + "T12:00:00");
}

/** Anos que têm encontros cadastrados, do mais antigo ao mais novo. */
export function getYears(meetings: Meeting[]) {
  return Array.from(new Set(meetings.map((m) => yearOf(m.meeting_date)))).sort(
    (a, b) => a - b
  );
}

/** Ano aberto por padrão: o mais recente que já teve algum encontro. */
export function getDefaultYear(meetings: Meeting[], today: string) {
  const pastYears = getYears(meetings.filter((m) => m.meeting_date <= today));
  if (pastYears.length > 0) return pastYears[pastYears.length - 1];
  const years = getYears(meetings);
  return years[years.length - 1] ?? yearOf(today);
}

/**
 * Um ano está encerrado quando todos os encontros dele já aconteceram
 * e não há mais nada previsto (ano anterior ao atual ou encontro de dezembro feito).
 */
export function isYearClosed(meetings: Meeting[], year: number, today: string) {
  const ofYear = meetings.filter((m) => yearOf(m.meeting_date) === year);
  if (ofYear.length === 0) return false;
  if (ofYear.some((m) => m.meeting_date > today)) return false;
  if (year < yearOf(today)) return true;
  return ofYear.some((m) => monthIndexOf(m.meeting_date) === 11);
}

export function getNextMeeting(meetings: Meeting[], today: string) {
  return (
    meetings
      .filter((m) => m.meeting_date > today)
      .sort((a, b) => a.meeting_date.localeCompare(b.meeting_date))[0] ?? null
  );
}

export function formatLongDate(date: string) {
  return toDate(date).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0);
  return parts[0].charAt(0) + parts[parts.length - 1].charAt(0);
}
