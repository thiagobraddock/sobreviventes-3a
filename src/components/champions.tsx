"use client";

import type { MemberWithRank } from "@/lib/types";
import { getInitials } from "@/lib/calendar";

function Trophy({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="trophy-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="0.55" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <path
        d="M18 8h28v14c0 9-6 16-14 16s-14-7-14-16V8Z"
        fill="url(#trophy-gold)"
      />
      <path
        d="M18 12H9v4c0 7 5 12 11 12M46 12h9v4c0 7-5 12-11 12"
        fill="none"
        stroke="url(#trophy-gold)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M28 38h8v8h-8z" fill="#d97706" />
      <path d="M20 48h24l2 8H18l2-8Z" fill="url(#trophy-gold)" />
      <path
        d="M32 14l2.4 4.9 5.4.8-3.9 3.8.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.9-3.8 5.4-.8L32 14Z"
        fill="#fff7d6"
        opacity="0.9"
      />
    </svg>
  );
}

function getChampions(ranking: MemberWithRank[]) {
  return ranking.filter((m) => m.rank === 1 && m.attendance_count > 0);
}

type CardProps = {
  year: number;
  ranking: MemberWithRank[];
  totalMeetings: number;
};

/** Destaque grande dos campeões de um ano encerrado. */
export function ChampionsCard({ year, ranking, totalMeetings }: CardProps) {
  const champions = getChampions(ranking);
  if (champions.length === 0) return null;

  const best = champions[0];
  const perfect = best.attendance_count === totalMeetings;

  return (
    <section
      aria-label={`Campeões de ${year}`}
      className="champions-card relative overflow-hidden mb-6 rounded-2xl border border-[var(--gold)]/50 bg-[var(--charcoal)] px-5 pt-7 pb-5 text-center"
    >
      <div className="champions-glow" aria-hidden="true" />
      <div className="champions-sparkles" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>

      <div className="relative">
        <Trophy className="trophy-bob mx-auto h-20 w-20 drop-shadow-[0_6px_24px_rgba(251,191,36,0.45)]" />

        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--gold)]">
          {champions.length > 1 ? "Campeões" : "Campeão"} {year}
        </p>
        <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
          {perfect ? "Presença perfeita" : "Mais presente do ano"}
        </p>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {best.attendance_count} de {totalMeetings} encontros
          {perfect ? " — não faltaram nenhum" : ""}
        </p>

        <ul className="mt-5 space-y-2 text-left">
          {champions.map((member) => (
            <li
              key={member.id}
              className="flex items-center gap-3 rounded-xl border border-[var(--gold)]/30 bg-gradient-to-r from-[var(--gold)]/15 to-transparent p-3"
            >
              <span className="relative shrink-0">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--gold)] font-bold text-black ring-2 ring-[var(--gold)]/40 ring-offset-2 ring-offset-[var(--charcoal)]">
                  {getInitials(member.name)}
                </span>
                <span
                  className="absolute -top-2.5 -right-2 rotate-[20deg] text-lg leading-none drop-shadow"
                  aria-hidden="true"
                >
                  👑
                </span>
              </span>
              <span className="flex-1 min-w-0 truncate text-base font-semibold text-[var(--text-primary)]">
                {member.name}
              </span>
              <span className="text-sm font-semibold tabular-nums text-[var(--gold)]">
                {member.percentage}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type BannerProps = {
  year: number;
  ranking: MemberWithRank[];
  onClick: () => void;
};

/** Faixa compacta lembrando os campeões do ano anterior. */
export function ChampionsBanner({ year, ranking, onClick }: BannerProps) {
  const champions = getChampions(ranking);
  if (champions.length === 0) return null;

  const names = champions.map((m) => {
    const parts = m.name.trim().split(/\s+/);
    return parts.length > 1
      ? `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`
      : parts[0];
  });

  return (
    <button
      onClick={onClick}
      className="mb-6 flex w-full items-center gap-3 rounded-xl border border-[var(--gold)]/40 bg-gradient-to-r from-[var(--gold)]/15 to-transparent p-3 text-left cursor-pointer transition-colors hover:border-[var(--gold)]/70"
    >
      <Trophy className="h-9 w-9 shrink-0" />
      <span className="flex-1 min-w-0">
        <span className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--gold)]">
          {champions.length > 1 ? "Campeões" : "Campeão"} de {year}
        </span>
        <span className="block truncate text-sm text-[var(--text-primary)]">
          {names.join(" · ")}
        </span>
      </span>
      <span className="text-[var(--text-muted)]" aria-hidden="true">
        ›
      </span>
    </button>
  );
}
