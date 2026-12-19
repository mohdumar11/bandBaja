import { FormEvent, useState } from "react";
import { loginOwner } from "@/services/authService";

type OwnerMobileLoginProps = {
  onAuthenticated: (user: Awaited<ReturnType<typeof loginOwner>>) => void | Promise<void>;
};

export function OwnerMobileLogin({ onAuthenticated }: OwnerMobileLoginProps) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!/^\d{10}$/.test(phone)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      await onAuthenticated(await loginOwner(phone));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to log in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm font-bold text-stone-700">Mobile number</span>
        <div className={`flex h-14 overflow-hidden rounded-xl border bg-white transition focus-within:ring-4 ${error ? "border-red-300 focus-within:border-red-400 focus-within:ring-red-100" : "border-stone-200 focus-within:border-rose-400 focus-within:ring-rose-100"}`}>
          <span className="grid w-16 place-items-center border-r border-stone-200 bg-stone-50 text-sm font-bold text-stone-600">+91</span>
          <input
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))}
            inputMode="numeric"
            autoComplete="tel"
            placeholder="9876543210"
            className="min-w-0 flex-1 bg-white px-4 text-lg font-semibold tracking-wide text-stone-900 outline-none placeholder:text-stone-400"
          />
        </div>
      </label>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
      <button disabled={loading} className="h-14 w-full rounded-xl bg-gradient-to-r from-rose-700 to-rose-600 px-5 font-bold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:bg-stone-300 disabled:shadow-none">
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Checking your hall...
          </span>
        ) : "Open my hall"}
      </button>
    </form>
  );
}
