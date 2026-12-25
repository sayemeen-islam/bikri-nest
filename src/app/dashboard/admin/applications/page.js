"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, formatDate } from "@/lib/api";
import { Badge, Button, Card, Input, PageHeader, Select, Skeleton, Spinner, statusTone } from "@/components/ui";

export default function AdminApplicationsPage() {
  const [apps, setApps] = useState(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(() => {
    const q = new URLSearchParams();
    if (status) q.set("status", status);
    if (search) q.set("search", search);
    apiFetch(`/api/admin/seller-applications?${q.toString()}`).then((r) => setApps(r.data)).catch((e) => { toast.error(e.message); setApps([]); });
  }, [status, search]);
  useEffect(load, [load]);

  const review = async (appDoc, decision) => {
    setBusyId(appDoc._id);
    try {
      await apiFetch(`/api/admin/seller-applications/${appDoc._id}`, { method: "PATCH", body: { status: decision } });
      toast.success(decision === "approved" ? "Seller approved — they now have seller access" : "Application rejected");
      load();
    } catch (e) { toast.error(e.message); } finally { setBusyId(""); }
  };

  return (
    <div>
      <PageHeader title="Seller Applications" subtitle="Review business information and identity documents (visible to admins only), then approve or reject." />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
        <Input label="Search applicant or business" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email, business…" />
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
        </Select>
      </div>
      {apps === null ? <Skeleton className="h-64 rounded-3xl" /> : apps.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-ink/60">No applications match these filters.</p>
      ) : (
        <div className="space-y-3">
          {apps.map((a) => (
            <Card key={a._id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold">{a.businessName}</p>
                  <p className="text-sm text-ink/60 dark:text-white/60">
                    {a.applicant?.name} · {a.applicant?.email} · {a.applicant?.phone || "no phone"} · applied {formatDate(a.createdAt)}
                  </p>
                </div>
                <Badge tone={statusTone(a.status)} className="capitalize">{a.status}</Badge>
              </div>
              <p className="mt-2 text-sm text-ink/70 dark:text-white/70">{a.businessDescription}</p>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div className="rounded-2xl bg-pale-purple/50 px-4 py-3 dark:bg-white/5"><dt className="font-semibold">NID / document (admin only)</dt><dd className="mt-0.5 break-words">{a.nidOrDocument}</dd></div>
                <div className="rounded-2xl bg-pale-purple/50 px-4 py-3 dark:bg-white/5"><dt className="font-semibold">Review</dt><dd className="mt-0.5">{a.reviewedBy ? `${a.reviewer?.name || "Admin"} · ${formatDate(a.reviewedAt)}` : "Not reviewed yet"}</dd></div>
              </dl>
              {a.status === "pending" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button disabled={busyId === a._id} onClick={() => review(a, "approved")}>{busyId === a._id ? <Spinner /> : "Approve seller"}</Button>
                  <Button variant="outline" disabled={busyId === a._id} onClick={() => review(a, "rejected")}>Reject application</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
