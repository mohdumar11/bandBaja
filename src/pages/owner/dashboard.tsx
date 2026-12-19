import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { FormEvent, useEffect, useState } from "react";
import { OwnerAvailabilityCalendar } from "@/components/owner/OwnerAvailabilityCalendar";
import { UpcomingEvents } from "@/components/owner/UpcomingEvents";
import { BookingAnalytics } from "@/components/owner/BookingAnalytics";
import { clearAuthSession, getAuthSession } from "@/services/authService";
import { createOwnerEntry, getHallById, getOwnerEntries, updateOwnerEntry } from "@/services/hallService";
import type { AuthUser, HallOwnerEntry, MarriageHall, OwnerEntryInput, OwnerEntryStatus } from "@/types/hall";

export default function OwnerDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hall, setHall] = useState<MarriageHall | null>(null);
  const [entries, setEntries] = useState<HallOwnerEntry[]>([]);
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<number | null>(null);
  const [entrySaving, setEntrySaving] = useState(false);
  const [entryError, setEntryError] = useState("");
  const [fullyPaid, setFullyPaid] = useState(false);
  const [entrySearch, setEntrySearch] = useState("");
  const [entryPage, setEntryPage] = useState(1);
  const [entryForm, setEntryForm] = useState<OwnerEntryInput & { status: OwnerEntryStatus }>({
    name: "",
    email: "",
    mobile: "",
    eventDate: "",
    eventType: "Wedding",
    guestCount: 0,
    status: "enquiry",
    totalAmount: 0,
    advanceAmount: 0,
    notes: "",
    followUpDate: "",
  });
  useEffect(() => {
    const session = getAuthSession();

    if (!session || session.role !== "owner" || !session.ownerId) {
      router.replace("/login");
      return;
    }

    Promise.resolve().then(() => setUser(session));

    getHallById(session.ownerId).then((result) => {
      setHall(result);
      if (result) getOwnerEntries(result.id).then(setEntries);
    });
  }, [router]);

  function logout() {
    clearAuthSession();
    router.replace("/");
  }

  function openNewEntry() {
    setEditingEntryId(null);
    setEntryError("");
    setFullyPaid(false);
    setEntryForm({
      name: "",
      email: "",
      mobile: "",
      eventDate: "",
      eventType: "Wedding",
      guestCount: 0,
      status: "enquiry",
      totalAmount: 0,
      advanceAmount: 0,
      notes: "",
      followUpDate: "",
    });
    setEntryModalOpen(true);
  }

  function openEditEntry(entry: HallOwnerEntry) {
    setEditingEntryId(entry.id);
    setEntryError("");
    setFullyPaid(entry.totalAmount > 0 && entry.advanceAmount === entry.totalAmount);
    setEntryForm({
      name: entry.name,
      email: entry.email ?? "",
      mobile: entry.mobile,
      eventDate: entry.eventDate.slice(0, 10),
      eventType: entry.eventType ?? "Wedding",
      guestCount: entry.guestCount,
      status: entry.status,
      totalAmount: entry.totalAmount,
      advanceAmount: entry.advanceAmount,
      notes: entry.notes ?? "",
      followUpDate: entry.followUpDate?.slice(0, 10) ?? "",
    });
    setEntryModalOpen(true);
  }

  async function submitOwnerEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hall) return;

    if (!/^\d{10}$/.test(entryForm.mobile)) {
      setEntryError("Incorrect mobile number.");
      return;
    }

    const entryToSave = {
      ...entryForm,
      advanceAmount: fullyPaid ? entryForm.totalAmount : entryForm.advanceAmount,
    };

    if (entryToSave.advanceAmount > entryToSave.totalAmount) {
      setEntryError("Advance amount cannot exceed the total amount.");
      return;
    }

    setEntrySaving(true);
    setEntryError("");

    try {
      if (editingEntryId) {
        await updateOwnerEntry(hall.id, editingEntryId, entryToSave);
      } else {
        await createOwnerEntry(hall.id, entryToSave);
      }
      setEntries(await getOwnerEntries(hall.id));
      setEntryModalOpen(false);
    } catch (error) {
      setEntryError(error instanceof Error ? error.message : "Unable to save entry.");
    } finally {
      setEntrySaving(false);
    }
  }

  if (!user || !hall) {
    return <main className="min-h-screen bg-[#fffaf4] p-8"><div className="mx-auto h-96 max-w-7xl animate-pulse rounded-3xl bg-stone-100" /></main>;
  }

  const normalizedSearch = entrySearch.trim().toLowerCase();
  const filteredEntries = normalizedSearch
    ? entries.filter((entry) =>
        [
          entry.name,
          entry.email,
          entry.mobile,
          entry.eventDate,
          entry.eventType,
          entry.guestCount,
          entry.status,
          entry.totalAmount,
          entry.advanceAmount,
          entry.remainingAmount,
        ].some((value) => String(value).toLowerCase().includes(normalizedSearch)),
      )
    : entries;
  const entriesPerPage = 10;
  const totalEntryPages = Math.ceil(filteredEntries.length / entriesPerPage);
  const currentEntryPage = Math.min(entryPage, Math.max(1, totalEntryPages));
  const paginatedEntries = filteredEntries.slice(
    (currentEntryPage - 1) * entriesPerPage,
    currentEntryPage * entriesPerPage,
  );

  return (
    <>
      <Head><title>Owner Dashboard — BandBaja</title></Head>
      <main className="min-h-screen bg-[#fffaf4]">
        <header className="border-b border-amber-100 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
            <Link href="/" className="text-2xl font-bold text-rose-700">Band<span className="text-amber-500">Baja</span></Link>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block"><p className="text-sm font-bold text-stone-900">{user.name}</p><p className="text-xs text-stone-500">Hall Owner</p></div>
              <button type="button" onClick={logout} className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-bold text-stone-700">Logout</button>
            </div>
          </div>
        </header>

        <div className="mx-auto min-w-0 max-w-7xl px-5 py-8 lg:px-8">
          <p className="text-sm font-bold text-rose-600">Owner dashboard</p>
          <h1 className="mt-1 break-words text-3xl font-bold text-stone-900">{hall.name}</h1>

          <div className="mt-7 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
            <BookingAnalytics entries={entries} />
            <UpcomingEvents entries={entries} />
          </div>

          <section className="mt-7 min-w-0">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl font-bold text-stone-900">
                Entries
                {filteredEntries.length > 0 && <span className="rounded-full bg-rose-700 px-2.5 py-1 text-xs text-white">{filteredEntries.length}</span>}
              </h2>
              <button type="button" onClick={openNewEntry} className="h-10 rounded-xl bg-rose-700 px-4 text-sm font-bold text-white">+ Add entry</button>
            </div>

            <div className="mb-4 flex items-center gap-3">
              <label className="relative flex-1">
                <span className="sr-only">Search entries</span>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  value={entrySearch}
                  onChange={(event) => {
                    setEntrySearch(event.target.value);
                    setEntryPage(1);
                  }}
                  placeholder="Search customer, mobile, event, status..."
                  className="h-12 w-full rounded-xl border border-stone-200 bg-white pl-12 pr-4 text-sm text-stone-900 outline-none placeholder:text-stone-400 focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                />
              </label>
              {entrySearch && (
                <button type="button" onClick={() => {
                  setEntrySearch("");
                  setEntryPage(1);
                }} className="h-12 rounded-xl border border-stone-200 bg-white px-4 text-sm font-bold text-stone-600 hover:bg-stone-50">
                  Clear
                </button>
              )}
            </div>

            <div className="max-w-full overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
              <table className="w-full min-w-[1500px] border-collapse text-left">
                <thead className="bg-stone-50 text-xs font-bold uppercase tracking-wide text-stone-500">
                  <tr>
                    <th className="relative sticky left-0 z-30 bg-stone-50 px-5 py-4 shadow-[4px_0_8px_-6px_rgba(0,0,0,0.35)] before:absolute before:inset-y-0 before:right-0 before:w-px before:bg-stone-200">Customer name</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Mobile</th>
                    <th className="px-5 py-4">Event date</th>
                    <th className="px-5 py-4">Event type</th>
                    <th className="px-5 py-4">Guest count</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Total amount</th>
                    <th className="px-5 py-4">Advance amount</th>
                    <th className="px-5 py-4">Remaining</th>
                    <th className="relative sticky right-0 z-30 bg-stone-50 px-5 py-4 text-right shadow-[-4px_0_8px_-6px_rgba(0,0,0,0.35)] before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-stone-200">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredEntries.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="px-5 py-10 text-center text-sm text-stone-500">{entries.length === 0 ? "No entries yet." : "No entries match your search."}</td>
                    </tr>
                  ) : paginatedEntries.map((entry) => (
                    <tr key={entry.id} className="group transition hover:bg-rose-50/40">
                      <td className="relative sticky left-0 z-20 bg-white px-5 py-4 font-bold text-stone-900 shadow-[4px_0_8px_-6px_rgba(0,0,0,0.35)] before:absolute before:inset-y-0 before:right-0 before:w-px before:bg-stone-200 group-hover:bg-rose-50">
                        {entry.name}
                        {entry.remainingAmount > 0 ? (
                          <span aria-label="Payment not fully paid" title="Payment not fully paid" className="absolute right-0 top-0 rounded-bl-lg bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Unpaid</span>
                        ) : (
                          <span aria-label="Payment fully paid" title="Payment fully paid" className="absolute right-0 top-0 rounded-bl-lg bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Paid</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm text-stone-700">{entry.email || "—"}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-stone-700">{entry.mobile}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-rose-700">
                        {new Date(`${entry.eventDate.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-5 py-4 text-sm text-stone-700">{entry.eventType || "—"}</td>
                      <td className="px-5 py-4 text-sm text-stone-700">{entry.guestCount}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${entry.status === "confirmed" ? "bg-emerald-50 text-emerald-700" : entry.status === "prebooked" ? "bg-amber-50 text-amber-700" : entry.status === "cancelled" ? "bg-red-50 text-red-700" : "bg-stone-100 text-stone-600"}`}>{entry.status}</span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-stone-700">₹{entry.totalAmount.toLocaleString("en-IN")}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-stone-700">₹{entry.advanceAmount.toLocaleString("en-IN")}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-stone-900">₹{entry.remainingAmount.toLocaleString("en-IN")}</td>
                      <td className="relative sticky right-0 z-20 bg-white px-5 py-4 text-right shadow-[-4px_0_8px_-6px_rgba(0,0,0,0.35)] before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-stone-200 group-hover:bg-rose-50">
                        <button type="button" onClick={() => openEditEntry(entry)} className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-50">Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalEntryPages > 1 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-stone-500">
                  Showing {(currentEntryPage - 1) * entriesPerPage + 1}-{Math.min(currentEntryPage * entriesPerPage, filteredEntries.length)} of {filteredEntries.length} entries
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" disabled={currentEntryPage === 1} onClick={() => setEntryPage(currentEntryPage - 1)} className="h-10 rounded-lg border border-stone-200 bg-white px-3 text-sm font-bold text-stone-700 disabled:cursor-not-allowed disabled:opacity-40">
                    Previous
                  </button>
                  {Array.from({ length: totalEntryPages }, (_, index) => index + 1).map((page) => (
                    <button key={page} type="button" aria-current={page === currentEntryPage ? "page" : undefined} onClick={() => setEntryPage(page)} className={`h-10 min-w-10 rounded-lg px-3 text-sm font-bold ${page === currentEntryPage ? "bg-rose-700 text-white" : "border border-stone-200 bg-white text-stone-700"}`}>
                      {page}
                    </button>
                  ))}
                  <button type="button" disabled={currentEntryPage === totalEntryPages} onClick={() => setEntryPage(currentEntryPage + 1)} className="h-10 rounded-lg border border-stone-200 bg-white px-3 text-sm font-bold text-stone-700 disabled:cursor-not-allowed disabled:opacity-40">
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="mt-7">
            <h2 className="mb-4 text-xl font-bold text-stone-900">Availability</h2>
            <OwnerAvailabilityCalendar hallId={hall.id} />
          </section>
        </div>

        {entryModalOpen && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-stone-950/50 px-5 py-8" role="dialog" aria-modal="true">
            <div className="max-h-[calc(100vh-4rem)] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl md:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-rose-600">Owner CRM</p>
                  <h2 className="mt-1 text-2xl font-bold text-stone-900">{editingEntryId ? "Update entry" : "Add entry"}</h2>
                </div>
                <button type="button" aria-label="Close" onClick={() => setEntryModalOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-stone-100 text-xl text-stone-600">×</button>
              </div>

              <form onSubmit={submitOwnerEntry} className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="block text-stone-900"><span className="mb-2 block text-sm font-bold">Customer name <span className="text-red-600">*</span></span><input required value={entryForm.name} onChange={(event) => setEntryForm({ ...entryForm, name: event.target.value })} className="h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-stone-900 outline-none" /></label>
                <label className="block">
                  <span className="mb-2 block text-sm font-bold">Mobile number <span className="text-red-600">*</span></span>
                  <input required inputMode="numeric" maxLength={10} value={entryForm.mobile} onChange={(event) => setEntryForm({ ...entryForm, mobile: event.target.value.replace(/\D/g, "").slice(0, 10) })} className="h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-stone-900 outline-none" />
                  {entryForm.mobile.length > 0 && entryForm.mobile.length !== 10 && <span className="mt-2 block text-sm font-semibold text-red-600">Incorrect mobile number.</span>}
                </label>
                <label className="block text-stone-900"><span className="mb-2 block text-sm font-bold">Email</span><input type="email" value={entryForm.email} onChange={(event) => setEntryForm({ ...entryForm, email: event.target.value })} className="h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-stone-900 outline-none" /></label>
                <label className="block text-stone-900"><span className="mb-2 block text-sm font-bold">Event date <span className="text-red-600">*</span></span><input required type="date" value={entryForm.eventDate} onChange={(event) => setEntryForm({ ...entryForm, eventDate: event.target.value })} className="h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-stone-900 outline-none" /></label>
                <label className="block text-stone-900"><span className="mb-2 block text-sm font-bold">Status <span className="text-red-600">*</span></span><select required value={entryForm.status} onChange={(event) => setEntryForm({ ...entryForm, status: event.target.value as OwnerEntryStatus })} className="h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-stone-900 outline-none"><option value="enquiry">Enquiry</option><option value="prebooked">Pre-booking</option><option value="confirmed">Confirmed booking</option><option value="cancelled">Cancelled</option></select></label>
                <label className="block text-stone-900"><span className="mb-2 block text-sm font-bold">Event type</span><input value={entryForm.eventType} onChange={(event) => setEntryForm({ ...entryForm, eventType: event.target.value })} className="h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-stone-900 outline-none" /></label>
                <label className="block text-stone-900"><span className="mb-2 block text-sm font-bold">Guest count</span><input type="number" min={0} value={entryForm.guestCount || ""} onChange={(event) => setEntryForm({ ...entryForm, guestCount: Number(event.target.value) })} className="h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-stone-900 outline-none" /></label>
                <label className="block text-stone-900"><span className="mb-2 block text-sm font-bold">Follow-up date</span><input type="date" value={entryForm.followUpDate ?? ""} onChange={(event) => setEntryForm({ ...entryForm, followUpDate: event.target.value })} className="h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-stone-900 outline-none" /></label>
                <label className="block text-stone-900"><span className="mb-2 block text-sm font-bold">Total amount <span className="text-red-600">*</span></span>                <input required type="number" min={0} value={entryForm.totalAmount || ""} onChange={(event) => {
                  const totalAmount = Number(event.target.value);
                  setEntryForm({ ...entryForm, totalAmount, advanceAmount: fullyPaid ? totalAmount : entryForm.advanceAmount });
                }} className="h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-stone-900 outline-none" /></label>
                <label className="block text-stone-900">
                  <span className="mb-2 block text-sm font-bold">Advance amount <span className="text-red-600">*</span></span>
                  <input required type="number" min={0} value={entryForm.advanceAmount || ""} disabled={fullyPaid} onChange={(event) => setEntryForm({ ...entryForm, advanceAmount: Number(event.target.value) })} className="h-12 w-full rounded-xl border border-stone-200 bg-white px-4 text-stone-900 outline-none disabled:bg-stone-100 disabled:text-stone-500" />
                  {entryForm.totalAmount > 0 && <span className="mt-2 block rounded-lg bg-amber-50 px-3 py-2 text-sm font-bold text-amber-800">Remaining: ₹{Math.max(0, entryForm.totalAmount - entryForm.advanceAmount).toLocaleString("en-IN")}</span>}
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-stone-200 px-4 py-3 sm:col-span-2">
                  <input type="checkbox" checked={fullyPaid} onChange={(event) => {
                    const checked = event.target.checked;
                    setFullyPaid(checked);
                    setEntryForm({ ...entryForm, advanceAmount: checked ? entryForm.totalAmount : 0 });
                  }} className="h-5 w-5 accent-rose-700" />
                  <span>
                    <span className="block text-sm font-bold text-stone-900">Fully paid</span>
                    <span className="block text-xs text-stone-500">Set the advance amount to the total amount.</span>
                  </span>
                </label>
                <label className="block text-stone-900 sm:col-span-2"><span className="mb-2 block text-sm font-bold">Notes</span><textarea rows={3} value={entryForm.notes} onChange={(event) => setEntryForm({ ...entryForm, notes: event.target.value })} className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none" /></label>

                {entryError && <p className="sm:col-span-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{entryError}</p>}

                <button type="submit" disabled={entrySaving} className="sm:col-span-2 h-12 rounded-xl bg-rose-700 px-5 font-bold text-white disabled:bg-stone-300">{entrySaving ? "Saving..." : editingEntryId ? "Update entry" : "Save entry"}</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
