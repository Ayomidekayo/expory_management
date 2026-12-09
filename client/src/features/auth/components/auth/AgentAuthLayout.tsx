import type { ReactNode } from "react";
import { Boxes, FileCheck2, PackageCheck, ShieldCheck, Truck } from "lucide-react";

interface Props {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

const features = [
  {
    Icon: PackageCheck,
    title: "Transit records",
    description: "Keep your truck and container transit information organised.",
  },
  {
    Icon: FileCheck2,
    title: "Supporting documents",
    description: "Submit and access documents associated with your transit records.",
  },
  {
    Icon: Truck,
    title: "Item-level tracking",
    description: "Review each item and follow its payment and lock status.",
  },
];

export default function AgentAuthLayout({
  eyebrow,
  title,
  description,
  children,
  footer,
}: Props) {
  return (
    <main className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      {/* Brand panel: desktop and larger laptop widths */}
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full border border-emerald-300/15" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-64 w-64 rounded-full border border-emerald-300/15" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-400 text-emerald-950 shadow-lg shadow-emerald-950/20">
              <Boxes size={27} strokeWidth={2.2} />
            </span>
            <span>
              <span className="block text-lg font-extrabold tracking-wide">OGW KAY IMPEX</span>
              <span className="mt-0.5 block text-xs font-semibold tracking-[0.2em] text-emerald-300">MANAGEMENT SYSTEM</span>
            </span>
          </div>

          <div className="mt-20 max-w-xl xl:mt-24">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700/70 bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Agent Transit Workspace
            </span>
            <h1 className="mt-7 text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
              Keep your transit operations <span className="text-emerald-300">clear and organised.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-emerald-100/80">
              Register your transit records, manage truck and container items, submit supporting documents and review payment updates in one secure workspace.
            </p>
          </div>

          <div className="mt-12 space-y-5">
            {features.map(({ Icon, title: featureTitle, description: featureDescription }) => (
              <div key={featureTitle} className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-700/60 bg-emerald-950/40 text-emerald-300">
                  <Icon size={21} />
                </span>
                <span>
                  <span className="block font-semibold text-white">{featureTitle}</span>
                  <span className="mt-1 block max-w-sm text-sm leading-6 text-emerald-100/65">{featureDescription}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-12 flex items-center gap-2 border-t border-emerald-800 pt-6 text-sm text-emerald-100/60">
          <ShieldCheck size={17} className="text-emerald-300" />
          Secure access to your Agent Transit records.
        </div>
      </section>

      {/* Form panel: fluid sizing for phones, tablets and laptops */}
      <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-8 sm:py-10 lg:px-10 xl:px-16">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-700 text-white">
              <Boxes size={24} />
            </span>
            <span>
              <span className="block font-extrabold tracking-wide text-slate-900">OGW KAY IMPEX</span>
              <span className="block text-xs font-semibold tracking-wider text-emerald-700">AGENT TRANSIT WORKSPACE</span>
            </span>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/60 sm:p-8">
            <div className="mb-7">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                {eyebrow}
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
            </div>

            {children}
            {footer}
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">OGW KAY IMPEX Management System</p>
        </div>
      </section>
    </main>
  );
}
