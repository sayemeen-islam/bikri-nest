import { formatPrice } from "@/lib/api";
import { Card } from "./ui";

/** Simple bar chart over monthly aggregation rows ({_id:"YYYY-MM", amount|count}). */
export default function TrendChart({ title, data, money = false, emptyText = "No data yet — trends build from real records." }) {
  const max = Math.max(1, ...(data || []).map((d) => (money ? d.amount : d.count) || 0));
  return (
    <Card className="p-5">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {!data?.length ? (
        <p className="mt-3 text-sm text-ink/60 dark:text-white/60">{emptyText}</p>
      ) : (
        <div className="mt-4 flex h-32 items-end gap-2">
          {data.map((d) => {
            const v = (money ? d.amount : d.count) || 0;
            return (
              <div key={d._id} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-lg bg-lavender" style={{ height: `${Math.max(6, Math.round((v / max) * 110))}px` }} title={`${d._id}: ${money ? formatPrice(v) : v}`} />
                <span className="truncate text-[10px] text-ink/50">{String(d._id).slice(2)}</span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
