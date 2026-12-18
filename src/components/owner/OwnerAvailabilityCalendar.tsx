import { useEffect, useMemo, useState } from "react";
import type { HallAvailabilityStatus } from "@/types/hall";
import { getHallAvailability, updateHallAvailability } from "@/services/hallService";

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function OwnerAvailabilityCalendar({ hallId }: { hallId: number }) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [statuses, setStatuses] = useState<Record<string, HallAvailabilityStatus>>({});
  const [savingDate, setSavingDate] = useState("");

  useEffect(() => {
    let cancelled = false;

    getHallAvailability(hallId, visibleMonth.getFullYear(), visibleMonth.getMonth()).then((result) => {
      if (!cancelled) setStatuses(result.dates);
    });

    return () => {
      cancelled = true;
    };
  }, [hallId, visibleMonth]);

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return Array.from({ length: firstDay + daysInMonth }, (_, index) => {
      if (index < firstDay) return null;
      return new Date(year, month, index - firstDay + 1);
    });
  }, [visibleMonth]);

  function getDateKey(date: Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  async function toggleDate(date: Date) {
    const key = getDateKey(date);
    const nextStatus: HallAvailabilityStatus = statuses[key] === "booked" ? "available" : "booked";
    setSavingDate(key);

    try {
      const result = await updateHallAvailability({ hallId, date: key, status: nextStatus });
      setStatuses(result.dates);
    } finally {
      setSavingDate("");
    }
  }

  function isPast(date: Date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <div className="mb-5 flex items-center justify-between">
        <button type="button" onClick={() => setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))} className="grid h-10 w-10 place-items-center rounded-full text-stone-600 hover:bg-stone-100">‹</button>
        <h3 className="font-bold text-stone-900">{visibleMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3>
        <button type="button" onClick={() => setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))} className="grid h-10 w-10 place-items-center rounded-full text-stone-600 hover:bg-stone-100">›</button>
      </div>

      <div className="grid grid-cols-7 text-center">
        {weekDays.map((day) => <div key={day} className="pb-2 text-xs font-bold text-stone-400">{day}</div>)}
        {calendarDays.map((date, index) => (
          <div key={index} className="aspect-square p-1">
            {date && (
              <button
                type="button"
                disabled={isPast(date) || savingDate === getDateKey(date)}
                onClick={() => toggleDate(date)}
                className={`h-full w-full rounded-xl text-sm font-semibold transition ${
                  statuses[getDateKey(date)] === "booked"
                    ? "cursor-not-allowed bg-red-100 text-red-700"
                    : isPast(date)
                      ? "cursor-not-allowed bg-stone-100 text-stone-300"
                      : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
                title={statuses[getDateKey(date)] === "booked" ? "Booked date" : isPast(date) ? "Past date" : "Click to change availability"}
              >
                {date.getDate()}
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 flex justify-center gap-5 text-xs font-semibold text-stone-500">
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Available</span>
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-red-500" />Booked</span>
      </div>
    </div>
  );
}
