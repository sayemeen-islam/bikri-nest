import { Card } from "./ui";

export default function StatCard({ label, value, sub, icon: Icon, tone = "text-plum dark:text-lavender" }) {
  return (
    <Card className="min-w-0 border-t-4 border-t-lavender p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm font-medium text-ink/55 dark:text-white/55">{label}</p>
        {Icon && (
          <span className={`shrink-0 rounded-xl bg-pale-purple p-2.5 dark:bg-white/10 ${tone}`}>
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      <p className="mt-2 truncate font-display text-3xl font-black tracking-tight">{value ?? "—"}</p>
      {sub && <p className="mt-1 text-xs text-ink/50 dark:text-white/50">{sub}</p>}
    </Card>
  );
}
