"use client";

import type { Meeting } from "@/lib/types";
import { toDate } from "@/lib/calendar";

export type View = { kind: "ranking" } | { kind: "winners" } | { kind: "meeting"; id: string };

type Props = {
  years: number[];
  selectedYear: number;
  onSelectYear: (year: number) => void;
  meetings: Meeting[];
  showWinners: boolean;
  view: View;
  onSelect: (view: View) => void;
};

function formatDate(dateStr: string): string {
  return toDate(dateStr).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  });
}

const base =
  "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer";
const active =
  "bg-[var(--electric)] text-white shadow-lg shadow-[var(--electric)]/25";
const idle =
  "bg-[var(--slate)] text-[var(--text-secondary)] border border-[var(--ash)] hover:bg-[var(--smoke)] hover:text-[var(--text-primary)] hover:border-[var(--electric)]/50";

export function MeetingSelector({
  years,
  selectedYear,
  onSelectYear,
  meetings,
  showWinners,
  view,
  onSelect,
}: Props) {
  const winnersActive = view.kind === "winners";

  return (
    <div className="mb-8 space-y-4">
      {/* Anos */}
      {years.length > 1 && (
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Ano"
            className="inline-flex max-w-full overflow-x-auto gap-1 p-1 rounded-xl bg-[var(--charcoal)] border border-[var(--ash)]"
          >
            {years.map((year) => {
              const isActive = year === selectedYear;
              return (
                <button
                  key={year}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectYear(year)}
                  className={`min-w-20 px-5 py-2.5 rounded-lg text-base font-semibold tabular-nums transition-all duration-150 cursor-pointer ${
                    isActive
                      ? active
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {year}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={() => onSelect({ kind: "ranking" })}
          className={`${base} ${view.kind === "ranking" ? active : idle}`}
        >
          Ranking
        </button>

        {showWinners && (
          <button
            onClick={() => onSelect({ kind: "winners" })}
            className={`${base} border ${
              winnersActive
                ? "bg-[var(--gold)] text-black border-[var(--gold)] shadow-lg shadow-[var(--gold)]/25"
                : "bg-[var(--gold)]/10 text-[var(--gold)] border-[var(--gold)]/50 hover:bg-[var(--gold)]/20"
            }`}
          >
            🏆 Vitoriosos
          </button>
        )}

        {meetings.map((meeting) => (
          <button
            key={meeting.id}
            onClick={() => onSelect({ kind: "meeting", id: meeting.id })}
            className={`${base} ${
              view.kind === "meeting" && view.id === meeting.id ? active : idle
            }`}
          >
            {formatDate(meeting.meeting_date)}
          </button>
        ))}
      </div>
    </div>
  );
}
