"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch, formatDate } from "@/lib/api";
import { Badge, Button, Input, PageHeader, Select, Skeleton } from "@/components/ui";

export default function AdminSellersPage() {
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(() => {
    apiFetch(`/api/admin/users?role=seller${search ? `&search=${encodeURIComponent(search)}` : ""}`)
      .then((r) => setUsers(status ? r.data.filter((u) => u.sellerStatus === status) : r.data))
      .catch((e) => { toast.error(e.message); setUsers([]); });
  }, [search, status]);
  useEffect(load, [load]);

  const patch = async (user, body, msg) => {
    setBusyId(user._id);
    try {
      await apiFetch(`/api/admin/users/${user._id}`, { method: "PATCH", body });
      toast.success(msg);
      load();
    } catch (e) { toast.error(e.message); } finally { setBusyId(""); }
  };

  return (
    <div>
      <PageHeader title="Manage Sellers" subtitle="Seller accounts, approval state, and suspension. Application documents live under Seller Applications." />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
        <Input label="Search sellers" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email, business…" />
        <Select label="Seller status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
        </Select>
      </div>
      {users === null ? <Skeleton className="h-64 rounded-3xl" /> : users.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-ink/60">No sellers match these filters. <Link className="font-semibold text-plum dark:text-lavender" href="/dashboard/admin/applications">Review applications</Link></p>
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <div key={u._id} className="flex flex-wrap items-center gap-3 rounded-3xl border border-border bg-surface p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
              {u.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={u.image} alt="" className="h-11 w-11 rounded-full object-cover" />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lavender font-bold text-white">{u.name?.[0]?.toUpperCase() || "S"}</span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{u.businessName || u.name} <span className="ml-1 text-xs font-normal text-ink/50">{u.email}</span></p>
                <p className="truncate text-xs text-ink/55 dark:text-white/55">{u.businessDescription || "—"} · Joined {formatDate(u.createdAt)}</p>
                <p className="mt-1 flex flex-wrap gap-1">
                  <Badge tone={u.sellerStatus === "approved" ? "green" : u.sellerStatus === "rejected" ? "red" : "amber"} className="capitalize">{u.sellerStatus || "pending"}</Badge>
                  {u.isBanned ? <Badge tone="red">Suspended</Badge> : null}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {u.sellerStatus !== "approved" && <Button size="sm" className="h-8 px-3 text-xs" disabled={busyId === u._id} onClick={() => patch(u, { sellerStatus: "approved", role: "seller" }, "Seller approved")}>Approve</Button>}
                {u.sellerStatus !== "rejected" && <Button size="sm" variant="outline" className="h-8 px-3 text-xs" disabled={busyId === u._id} onClick={() => patch(u, { sellerStatus: "rejected", role: "user" }, "Seller rejected — account remains a buyer")}>Reject</Button>}
                <Button size="sm" variant={u.isBanned ? "primary" : "danger"} className="h-8 px-3 text-xs" disabled={busyId === u._id} onClick={() => patch(u, { isBanned: !u.isBanned }, u.isBanned ? "Seller reinstated" : "Seller suspended")}>
                  {u.isBanned ? "Reinstate" : "Suspend"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
