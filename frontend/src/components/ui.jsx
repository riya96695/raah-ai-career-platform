import { useEffect, useState } from "react";
import { AlertCircle, Check, Compass, Flag, Plus, Sparkles, X } from "lucide-react";

export function BrandMark({ size = "md", dark = false }) {
  const box = size === "sm" ? "h-6 w-6 rounded-md" : size === "lg" ? "h-8 w-8 rounded-lg" : "h-7 w-7 rounded-lg";
  const icon = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-4.5 w-4.5" : "h-4 w-4";
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`grid place-items-center bg-gradient-to-br from-indigo-500 to-zinc-900 text-white shadow-xs ring-1 ring-white/15 ${box}`}>
        <Compass className={icon} strokeWidth={2.2} />
      </span>
      <span className="flex items-baseline gap-1.5">
        <span className={`font-display font-bold tracking-tight ${size === "lg" ? "text-lg" : size === "sm" ? "text-[15px]" : "text-base"} ${dark ? "text-white" : "text-ink"}`}>
          Raah
        </span>
        <span className={`text-[11px] font-medium ${dark ? "text-zinc-500" : "text-mute"}`} lang="hi">
          राह
        </span>
      </span>
    </span>
  );
}

const PANEL_VARIANTS = {
  default: "border-line bg-white shadow-[0_1px_2px_rgba(9,9,11,0.03)]",
  elevated: "border-line bg-white shadow-[0_12px_32px_-12px_rgba(9,9,11,0.12)]",
  hero: "border-zinc-800 bg-gradient-to-br from-zinc-950 via-zinc-900 to-indigo-950 text-white shadow-[0_12px_30px_-10px_rgba(9,9,11,0.35)]",
  highlight: "border-amber-200/80 bg-amber-50/50",
  subtle: "border-line bg-zinc-50/80",
};

export function Panel({ variant = "default", className = "", children, ...rest }) {
  return (
    <section className={`rounded-xl border p-5 transition-all duration-150 ${PANEL_VARIANTS[variant] || PANEL_VARIANTS.default} ${className}`} {...rest}>
      {children}
    </section>
  );
}

const BTN = "inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 whitespace-nowrap";
const VARIANTS = {
  primary: "bg-ink text-white shadow-2xs hover:bg-zinc-800",
  accent: "bg-amber-400 text-zinc-950 shadow-2xs hover:bg-amber-300",
  jade: "bg-jade text-white shadow-2xs hover:brightness-105",
  ghost: "border border-line bg-white text-ink shadow-2xs hover:border-zinc-300 hover:bg-zinc-50",
  danger: "bg-coral text-white hover:brightness-105",
};

export function Button({ variant = "primary", className = "", ...rest }) {
  return <button className={`${BTN} ${VARIANTS[variant] || VARIANTS.primary} ${className}`} {...rest} />;
}

export function PageHeader({ eyebrow, title, action, children }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-3.5 animate-fade-up">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-1 inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-indigo">
            <Sparkles className="h-3 w-3" />
            {eyebrow}
          </p>
        )}
        <h1 className="text-lg font-bold tracking-tight text-ink sm:text-xl">{title}</h1>
        {children && <p className="mt-0.5 text-xs leading-relaxed text-mute">{children}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export function StatCard({ icon: Icon, label, value, sub, tone = "ink", className = "" }) {
  const iconTone = {
    ink: "bg-zinc-100 text-zinc-700",
    jade: "bg-emerald-50 text-emerald-700",
    marigold: "bg-amber-50 text-amber-700",
    indigo: "bg-indigo-50 text-indigo-600",
  }[tone];

  return (
    <Panel className={`card-3d p-3.5 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-mute">{label}</p>
        {Icon && (
          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md ${iconTone}`}>
            <Icon className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
      <p className="mt-1.5 truncate font-display text-lg font-bold tracking-tight text-ink tabular-nums">
        {value}
      </p>
      {sub && <p className="mt-0.5 truncate text-[11px] font-medium text-mute">{sub}</p>}
    </Panel>
  );
}

export function RingProgress({ percent, size = 112, stroke = 9, label = "Ready", dark = false }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, percent || 0));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={dark ? "rgba(255,255,255,0.12)" : "#e4e4e7"} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={dark ? "#fbbf24" : "#059669"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped / 100)}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`font-display text-xl font-bold tabular-nums ${dark ? "text-white" : "text-ink"}`}>{clamped}%</span>
        {label && <span className={`text-[10px] font-medium ${dark ? "text-zinc-400" : "text-mute"}`}>{label}</span>}
      </div>
    </div>
  );
}

const HINTS = [
  "Reading your profile",
  "Comparing with industry benchmarks",
  "Tailoring recommendations",
  "Gemini is generating structured output",
];

export function Loader({ label, hints = HINTS }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % hints.length), 2600);
    return () => clearInterval(id);
  }, [hints.length]);
  return (
    <div role="status" aria-live="polite" className="mx-auto my-12 max-w-md animate-fade-up">
      <Panel variant="elevated" className="py-10 text-center">
        <div className="mx-auto mb-5 grid h-10 w-10 place-items-center rounded-lg bg-zinc-900 text-amber-400 shadow-xs">
          <Sparkles className="h-5 w-5 animate-pulse" />
        </div>
        <div className="relative mx-auto h-2.5 w-44">
          <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-zinc-300" />
          <span className="travel-dot absolute top-0 h-2.5 w-2.5 rounded-full bg-indigo" />
        </div>
        <p className="mt-5 font-display text-base font-bold text-ink">{label}</p>
        <p className="mt-1 text-xs font-medium text-mute">{hints[i]}</p>
      </Panel>
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-ink">
      <div className="flex items-center gap-2.5">
        <AlertCircle className="h-4 w-4 shrink-0 text-coral" />
        <span className="text-xs font-medium">{message}</span>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="rounded-lg border border-rose-300 bg-white px-3 py-1 text-xs font-semibold text-coral transition hover:bg-coral hover:text-white">
          Try again
        </button>
      )}
    </div>
  );
}

const TONES = {
  mist: "bg-zinc-100 text-zinc-700 border border-zinc-200/80",
  jade: "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
  marigold: "bg-amber-50 text-amber-800 border border-amber-200/80",
  coral: "bg-rose-50 text-rose-700 border border-rose-200/80",
  indigo: "bg-indigo-50 text-indigo-700 border border-indigo-200/80",
};

export function Tag({ tone = "mist", className = "", children }) {
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold ${TONES[tone] || TONES.mist} ${className}`}>{children}</span>;
}

export function Bar({ value, tone = "jade", label, height = "h-1.5" }) {
  const bg = {
    jade: "bg-emerald-600",
    marigold: "bg-amber-500",
    ink: "bg-indigo-600",
  }[tone];
  return (
    <div className={`${height} overflow-hidden rounded-full bg-zinc-100`} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full transition-all duration-500 ease-out ${bg}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Chips({ value, onChange, suggestions = [], placeholder }) {
  const [t, setT] = useState("");
  const add = (x) => {
    x = x.trim();
    if (x && !value.includes(x)) onChange([...value, x]);
    setT("");
  };
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-line bg-zinc-50/50 px-3 py-2 transition focus-within:border-indigo focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo/10">
        {value.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-md bg-ink px-2 py-0.5 text-xs font-medium text-white">
            {v}
            <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))} className="rounded p-0.5 text-zinc-400 hover:text-white">
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          value={t}
          onChange={(e) => setT(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(t); }
            if (e.key === "Backspace" && !t && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => t.trim() && add(t)}
          placeholder={placeholder}
          className="min-w-40 flex-1 bg-transparent py-0.5 text-sm outline-none placeholder:text-mute/70"
        />
      </div>
      {suggestions.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {suggestions.filter((s) => !value.includes(s)).map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="inline-flex items-center gap-1 rounded-md border border-line bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-50">
              <Plus className="h-3 w-3 text-jade" /> {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ConfirmModal({ open, title, message, confirmLabel = "Confirm", variant = "primary", onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-4 backdrop-blur-xs animate-fade-up" role="dialog" aria-modal="true">
      <Panel variant="elevated" className="w-full max-w-md">
        <h3 className="text-base font-bold text-ink">{title}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-mute">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button variant={variant} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </Panel>
    </div>
  );
}

export const CheckIcon = ({ className = "h-3.5 w-3.5" }) => <Check className={className} strokeWidth={2.6} aria-hidden="true" />;
export const FlagIcon = ({ className = "h-3.5 w-3.5" }) => <Flag className={className} aria-hidden="true" />;
