import { useEffect, useMemo, useState } from "react";
import type { HallOwnerEntry } from "@/types/hall";

type UpcomingEventsProps = {
  entries: HallOwnerEntry[];
};

export function UpcomingEvents({ entries }: UpcomingEventsProps) {
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setToday(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const upcomingEntries = useMemo(() => {
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    return entries
      .filter((entry) => entry.status !== "cancelled")
      .filter((entry) => new Date(`${entry.eventDate.slice(0, 10)}T00:00:00`) >= startOfToday)
      .sort((first, second) => first.eventDate.localeCompare(second.eventDate))
      .slice(0, 7);
  }, [entries, today]);

  return (
    <aside className="min-w-0 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-stone-900">Upcoming week events</h2>
        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">{upcomingEntries.length}</span>
      </div>

      {upcomingEntries.length === 0 ? (
        <p className="mt-5 text-sm text-stone-500">No upcoming events.</p>
      ) : (
        <div className="mt-4 divide-y divide-stone-100">
          {upcomingEntries.map((entry) => (
            <div key={entry.id} className="relative py-3 first:pt-0 last:pb-0">
              {entry.remainingAmount > 0 ? (
                <span className="absolute right-0 top-0 rounded-bl-lg bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                  Unpaid
                </span>
              ) : (
                <span className="absolute right-0 top-0 rounded-bl-lg bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                  Paid
                </span>
              )}
              <div className="min-w-0 pr-14">
                <p className="truncate text-sm font-bold text-stone-900">{entry.name}</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <p className="truncate text-xs text-stone-500">{entry.mobile}</p>
                  <p className="whitespace-nowrap text-right text-xs font-bold text-rose-700">
                    {new Date(`${entry.eventDate.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
