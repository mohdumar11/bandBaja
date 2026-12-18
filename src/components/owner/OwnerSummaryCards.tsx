type OwnerSummaryCardsProps = {
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
};

export function OwnerSummaryCards({ totalBookings, confirmedBookings, pendingBookings }: OwnerSummaryCardsProps) {
  const cards = [
    { label: "Total bookings", value: totalBookings, tone: "bg-rose-50 text-rose-700" },
    { label: "Confirmed", value: confirmedBookings, tone: "bg-emerald-50 text-emerald-700" },
    { label: "Pending", value: pendingBookings, tone: "bg-amber-50 text-amber-700" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-sm font-semibold text-stone-500">{card.label}</p>
          <div className={`mt-3 inline-flex h-12 min-w-12 items-center justify-center rounded-xl px-3 text-2xl font-bold ${card.tone}`}>
            {card.value}
          </div>
        </div>
      ))}
    </div>
  );
}
