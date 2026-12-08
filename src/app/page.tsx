"use client";

import { useState, useEffect, useMemo } from "react";
import { RankingList } from "@/components/ranking-list";
import { MeetingSelector, type View } from "@/components/meeting-selector";
import { ChampionsBanner, ChampionsCard } from "@/components/champions";
import type { MemberWithRank, Meeting, Member } from "@/lib/types";
import {
  formatLongDate,
  getDefaultYear,
  getNextMeeting,
  getToday,
  getYears,
  isYearClosed,
  toDate,
  yearOf,
} from "@/lib/calendar";

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Falha ao carregar ${url}`);
  }

  return response.json();
}

export default function Home() {
  const [today] = useState(getToday);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [rankingByYear, setRankingByYear] = useState<Record<number, MemberWithRank[]>>({});
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [view, setView] = useState<View>({ kind: "ranking" });
  const [attendeesCache, setAttendeesCache] = useState<Record<string, Member[]>>({});
  const [loading, setLoading] = useState(true);
  const [loadingAttendees, setLoadingAttendees] = useState(false);

  // Carrega encontros e o ranking de cada ano (poucos anos, tudo de uma vez)
  useEffect(() => {
    const loadData = async () => {
      try {
        const meetingsData = await fetchJson<Meeting[]>("/api/meetings");
        const years = getYears(meetingsData);
        const rankings = await Promise.all(
          years.map((year) =>
            fetchJson<MemberWithRank[]>(`/api/ranking?year=${year}`)
          )
        );

        setMeetings(meetingsData);
        setRankingByYear(
          Object.fromEntries(years.map((year, i) => [year, rankings[i]]))
        );
        const defaultYear = getDefaultYear(meetingsData, today);
        setSelectedYear(defaultYear);
        // Ano recém-encerrado abre direto na celebração dos vitoriosos
        if (isYearClosed(meetingsData, defaultYear, today)) {
          setView({ kind: "winners" });
        }
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [today]);

  const years = useMemo(() => getYears(meetings), [meetings]);
  const year = selectedYear ?? yearOf(today);

  const yearMeetings = useMemo(
    () => meetings.filter((m) => yearOf(m.meeting_date) === year),
    [meetings, year]
  );
  const pastYearMeetings = yearMeetings.filter((m) => m.meeting_date <= today);
  const ranking = rankingByYear[year] ?? [];
  const yearClosed = isYearClosed(meetings, year, today);

  const previousYear = year - 1;
  const showPreviousChampions =
    years.includes(previousYear) && isYearClosed(meetings, previousYear, today);

  const nextMeeting = getNextMeeting(meetings, today);

  const handleSelectYear = (newYear: number, nextView: View = { kind: "ranking" }) => {
    setSelectedYear(newYear);
    setView(nextView);
  };

  // Troca instantânea + busca presentes se ainda não estiverem em cache
  const handleSelect = async (nextView: View) => {
    setView(nextView);
    if (nextView.kind !== "meeting") return;

    const meetingId = nextView.id;
    if (attendeesCache[meetingId]) return;

    setLoadingAttendees(true);
    try {
      const attendees = await fetchJson<Member[]>(
        `/api/meetings/${encodeURIComponent(meetingId)}/attendees`
      );
      setAttendeesCache((prev) => ({ ...prev, [meetingId]: attendees }));
    } catch (error) {
      console.error("Failed to load attendees:", error);
    } finally {
      setLoadingAttendees(false);
    }
  };

  const selectedMeetingId = view.kind === "meeting" ? view.id : null;
  const selectedMeeting = selectedMeetingId
    ? meetings.find((m) => m.id === selectedMeetingId) ?? null
    : null;

  const selectedMeetingAttendees = selectedMeetingId
    ? attendeesCache[selectedMeetingId] ?? null
    : null;

  if (loading) {
    return (
      <main className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <header className="text-center mb-10">
            <div className="mx-auto mb-5 h-52 sm:h-64 w-52 sm:w-64 rounded-full bg-[var(--slate)] animate-pulse" />
            <div className="h-5 w-48 mx-auto bg-[var(--slate)] rounded animate-pulse" />
          </header>
          <div className="h-12 w-44 mx-auto mb-4 bg-[var(--slate)] rounded-xl animate-pulse" />
          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-10 w-20 bg-[var(--slate)] rounded-lg animate-pulse" />
            ))}
          </div>
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 bg-[var(--slate)] rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <img
            src="/logo-sobreviventes.png"
            alt="Sobreviventes 3A"
            className="mx-auto mb-5 h-44 sm:h-64 w-auto"
          />
          <p className="text-[var(--text-muted)] text-base sm:text-lg uppercase tracking-widest">
            Ranking de frequência
          </p>
          {nextMeeting && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--ash)] bg-[var(--charcoal)] px-3 py-1.5 text-xs text-[var(--text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--success)]" aria-hidden="true" />
              Próximo encontro:{" "}
              <span className="text-[var(--text-primary)]">
                {formatLongDate(nextMeeting.meeting_date)}
              </span>
            </p>
          )}
        </header>

        <MeetingSelector
          years={years}
          selectedYear={year}
          onSelectYear={handleSelectYear}
          meetings={[...pastYearMeetings].sort((a, b) =>
            b.meeting_date.localeCompare(a.meeting_date)
          )}
          showWinners={yearClosed}
          view={view}
          onSelect={handleSelect}
        />

        {selectedMeeting ? (
          <div className="mb-8">
            {selectedMeeting.photo_url && (
              <div className="mb-6 rounded-xl overflow-hidden border border-[var(--ash)]">
                <img
                  src={selectedMeeting.photo_url}
                  alt={`Encontro de ${toDate(selectedMeeting.meeting_date).toLocaleDateString("pt-BR")}`}
                  className="w-full h-auto"
                />
              </div>
            )}

            <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
              Presentes em{" "}
              {toDate(selectedMeeting.meeting_date).toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </h2>

            {loadingAttendees || !selectedMeetingAttendees ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-[var(--slate)] rounded-lg border border-[var(--ash)]">
                    <div className="w-8 h-8 rounded-full bg-[var(--ash)] animate-pulse" />
                    <div className="h-4 w-32 bg-[var(--ash)] rounded animate-pulse" />
                  </div>
                ))}
              </div>
            ) : selectedMeetingAttendees.length > 0 ? (
              <ul className="space-y-2">
                {selectedMeetingAttendees.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center gap-3 p-3 bg-[var(--slate)] rounded-lg border border-[var(--ash)]"
                  >
                    <span className="w-8 h-8 rounded-full bg-[var(--electric)] text-white flex items-center justify-center text-sm font-medium">
                      {member.name.charAt(0)}
                    </span>
                    <span className="text-[var(--text-primary)]">{member.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[var(--text-muted)] italic">
                Nenhuma presença registrada
              </p>
            )}
          </div>
        ) : view.kind === "winners" && yearClosed ? (
          <ChampionsCard
            year={year}
            ranking={ranking}
            totalMeetings={pastYearMeetings.length}
          />
        ) : (
          <>
            {showPreviousChampions && (
              <ChampionsBanner
                year={previousYear}
                ranking={rankingByYear[previousYear] ?? []}
                onClick={() => handleSelectYear(previousYear, { kind: "winners" })}
              />
            )}

            {pastYearMeetings.length > 0 ? (
              <RankingList ranking={ranking} totalMeetings={pastYearMeetings.length} />
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--ash)] px-5 py-8 text-center">
                <p className="text-2xl font-bold text-[var(--text-primary)]">
                  {year} vem aí
                </p>
                {yearMeetings[0] && (
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Primeiro encontro:{" "}
                    <span className="text-[var(--text-primary)]">
                      {formatLongDate(
                        [...yearMeetings].sort((a, b) =>
                          a.meeting_date.localeCompare(b.meeting_date)
                        )[0].meeting_date
                      )}
                    </span>
                  </p>
                )}
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Todo mundo começa do zero.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
