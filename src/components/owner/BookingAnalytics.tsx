import { useMemo, useState } from "react";
import type { HallOwnerEntry } from "@/types/hall";

type BookingAnalyticsProps = {
  entries: HallOwnerEntry[];
};

type AnalyticsMode = "year" | "month";

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function BookingAnalytics({ entries }: BookingAnalyticsProps) {
  const [today] = useState(() => new Date());
  const [mode, setMode] = useState<AnalyticsMode>("year");
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());

  const years = useMemo(() => {
    const entryYears = entries
      .map((entry) => Number(entry.eventDate.slice(0, 4)))
      .filter((year) => Number.isFinite(year));
    return Array.from(new Set([...entryYears, today.getFullYear()])).sort((a, b) => b - a);
  }, [entries, today]);

  const chartData = useMemo(() => {
    const activeEntries = entries.filter((entry) => entry.status !== "cancelled");

    if (mode === "year") {
      return monthNames.map((label, month) => ({
        label,
        count: activeEntries.filter((entry) => {
          const eventDate = new Date(`${entry.eventDate.slice(0, 10)}T00:00:00`);
          return eventDate.getFullYear() === selectedYear && eventDate.getMonth() === month;
        }).length,
      }));
    }

    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      return {
        label: String(day),
        count: activeEntries.filter((entry) => {
          const eventDate = new Date(`${entry.eventDate.slice(0, 10)}T00:00:00`);
          return eventDate.getFullYear() === selectedYear
            && eventDate.getMonth() === selectedMonth
            && eventDate.getDate() === day;
        }).length,
      };
    });
  }, [entries, mode, selectedMonth, selectedYear]);

  const maxCount = Math.max(1, ...chartData.map((item) => item.count));
  const totalCount = chartData.reduce((total, item) => total + item.count, 0);
  const selectedMonthIncome = entries
    .filter((entry) => entry.status !== "cancelled")
    .filter((entry) => {
      const eventDate = new Date(`${entry.eventDate.slice(0, 10)}T00:00:00`);
      return eventDate.getFullYear() === selectedYear && eventDate.getMonth() === selectedMonth;
    })
    .reduce((total, entry) => total + entry.advanceAmount, 0);
  const selectedYearIncome = entries
    .filter((entry) => entry.status !== "cancelled")
    .filter((entry) => {
      const eventDate = new Date(`${entry.eventDate.slice(0, 10)}T00:00:00`);
      return eventDate.getFullYear() === selectedYear;
    })
    .reduce((total, entry) => total + entry.advanceAmount, 0);

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

  return (
    <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-rose-600">Booking analytics</p>
          <h2 className="mt-1 text-xl font-bold text-stone-900">
            {mode === "year" ? `${selectedYear} overview` : `${monthNames[selectedMonth]} ${selectedYear} overview`}
          </h2>
          <p className="mt-1 text-sm text-stone-500">{totalCount} booking{totalCount === 1 ? "" : "s"} in this period</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-stone-200 bg-stone-50 p-1">
            <button type="button" onClick={() => setMode("year")} className={`rounded-lg px-3 py-2 text-sm font-bold ${mode === "year" ? "bg-white text-rose-700 shadow-sm" : "text-stone-500"}`}>
              Year
            </button>
            <button type="button" onClick={() => setMode("month")} className={`rounded-lg px-3 py-2 text-sm font-bold ${mode === "month" ? "bg-white text-rose-700 shadow-sm" : "text-stone-500"}`}>
              Month
            </button>
          </div>

          {mode === "month" && (
            <select aria-label="Month" value={selectedMonth} onChange={(event) => setSelectedMonth(Number(event.target.value))} className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-stone-700">
              {monthNames.map((month, index) => <option key={month} value={index}>{month}</option>)}
            </select>
          )}

          <select aria-label="Year" value={selectedYear} onChange={(event) => setSelectedYear(Number(event.target.value))} className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-stone-700">
            {years.map((year) => <option key={year} value={year}>{year}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-6 max-w-full overflow-x-auto">
        <div className={`flex min-w-max items-end gap-2 border-b border-stone-200 pb-3 ${mode === "year" ? "w-[720px]" : "w-[930px]"}`}>
          {chartData.map((item) => (
            <div
              key={item.label}
              className="flex h-52 flex-1 flex-col items-center justify-end gap-2"
              title={`${item.label}: ${item.count} booking${item.count === 1 ? "" : "s"}`}
            >
              <span className="text-xs font-bold text-stone-600">{item.count}</span>
              <div
                className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-rose-700 to-rose-400 transition-all"
                style={{ height: `${Math.max(item.count > 0 ? 8 : 2, (item.count / maxCount) * 160)}px` }}
              />
              <span className="text-[11px] font-semibold text-stone-500">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 border-t border-stone-200 pt-5">
        <p className="text-sm font-bold text-rose-600">Income</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-4">
            <p className="text-sm font-semibold text-stone-500">Monthly income · {monthNames[selectedMonth]} {selectedYear}</p>
            <p className="mt-2 text-2xl font-bold text-stone-900">{formatCurrency(selectedMonthIncome)}</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-4">
            <p className="text-sm font-semibold text-stone-500">Yearly income · {selectedYear}</p>
            <p className="mt-2 text-2xl font-bold text-stone-900">{formatCurrency(selectedYearIncome)}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
