import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { OwnerMobileLogin } from "@/components/auth/OwnerMobileLogin";
import { saveAuthSession } from "@/services/authService";
import type { AuthUser } from "@/types/hall";

export default function LoginPage() {
  const router = useRouter();

  async function handleAuthenticated(user: AuthUser) {
    saveAuthSession(user);
    await router.replace("/owner/dashboard");
  }

  return (
    <>
      <Head>
        <title>Owner Login — BandBaja</title>
      </Head>
      <main className="relative min-h-screen overflow-hidden bg-[#fffaf4]">
        <div className="absolute -left-28 top-20 h-72 w-72 rounded-full bg-rose-200/40 blur-3xl" />
        <div className="absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-amber-200/40 blur-3xl" />

        <div className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-5 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <section className="hidden lg:block">
            <Link href="/" className="text-3xl font-bold tracking-tight text-rose-700">Band<span className="text-amber-500">Baja</span></Link>
            <div className="mt-20 max-w-xl">
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-rose-600">Hall owner workspace</p>
              <h1 className="mt-5 text-6xl font-bold leading-[1.08] text-stone-900">Manage every booking from one place.</h1>
              <p className="mt-6 max-w-lg text-lg leading-8 text-stone-600">See upcoming events, update availability, and keep your hall running smoothly.</p>

              <div className="mt-10 grid max-w-lg grid-cols-2 gap-3">
                {["Bookings", "Availability"].map((item, index) => (
                  <div key={item} className="rounded-2xl border border-white/80 bg-white/70 p-4 shadow-sm backdrop-blur">
                    <div className={`mb-3 grid h-9 w-9 place-items-center rounded-xl ${index === 0 ? "bg-rose-100 text-rose-700" : index === 1 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                      <span className="text-sm font-bold">{index + 1}</span>
                    </div>
                    <p className="text-sm font-bold text-stone-800">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="mx-auto w-full max-w-md">
            <Link href="/" className="mb-10 block text-2xl font-bold text-rose-700 lg:hidden">Band<span className="text-amber-500">Baja</span></Link>
            <div className="rounded-[2rem] border border-white/80 bg-white/95 p-7 shadow-[0_24px_70px_-30px_rgba(120,53,15,0.35)] backdrop-blur sm:p-9">
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-rose-600">Owner login</p>
                  <h2 className="mt-3 text-3xl font-bold text-stone-900">Welcome back</h2>
                  <p className="mt-3 text-sm leading-6 text-stone-500">Enter your registered mobile number to open the dashboard.</p>
                </div>
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rose-100 text-rose-700">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
                    <path d="M4 4h16v16H4z" />
                    <path d="M8 9h8M8 13h5" />
                  </svg>
                </div>
              </div>

              <OwnerMobileLogin onAuthenticated={handleAuthenticated} />

              <div className="mt-7 flex items-center gap-3 rounded-xl bg-stone-50 px-4 py-3 text-xs leading-5 text-stone-500">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 shrink-0 text-emerald-600">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                  <path d="m9 12 2 2 4-5" />
                </svg>
                Your number is checked securely against your registered hall.
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
