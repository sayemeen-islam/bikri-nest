"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, formatDate } from "@/lib/api";
import { Badge, Button, Input, PageHeader, Select, Skeleton } from "@/components/ui";

export default function AdminUsersPage() {
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(() => {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (role) q.set("role", role);
    apiFetch(`/api/admin/users?${q.toString()}`).then((r) => setUsers(r.data)).catch((e) => { toast.error(e.message); setUsers([]); });
  }, [search, role]);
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
      <PageHeader title="Manage Users" subtitle="Search, filter, ban/unban, and promote users. Passwords and tokens are never shown here." />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
        <Input label="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. Rahim" />
        <Select label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option><option value="user">Buyers</option><option value="seller">Sellers</option><option value="admin">Admins</option>
        </Select>
      </div>
      {users === null ? <Skeleton className="h-64 rounded-3xl" /> : users.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-ink/60">No users match these filters.</p>
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <div key={u._id} className="flex flex-wrap items-center gap-3 rounded-3xl border border-border bg-surface p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
              {u.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={u.image} alt="" className="h-11 w-11 rounded-full object-cover" />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lavender font-bold text-white">{u.name?.[0]?.toUpperCase() || "U"}</span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{u.name} <span className="ml-1 text-xs font-normal text-ink/50">{u.email}</span></p>
                <p className="text-xs text-ink/55">
                  <Badge tone="plum" className="mr-1 capitalize">{u.role}</Badge>
                  {u.role === "seller" && <Badge tone={u.sellerStatus === "approved" ? "green" : u.sellerStatus === "rejected" ? "red" : "amber"} className="mr-1 capitalize">{u.sellerStatus || "pending"}</Badge>}
                  {u.isBanned ? <Badge tone="red">Banned</Badge> : <Badge tone="green">Active</Badge>}
                  <span className="ml-2 dark:text-white/55">Joined {formatDate(u.createdAt)}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {u.role === "user" && <Button size="sm" variant="outline" className="h-8 px-3 text-xs" disabled={busyId === u._id} onClick={() => patch(u, { role: "seller" }, `${u.name} promoted to approved seller`)}>Promote to seller</Button>}
                {u.role !== "admin" && (
                  <Button size="sm" variant={u.isBanned ? "primary" : "danger"} className="h-8 px-3 text-xs" disabled={busyId === u._id}
                    onClick={() => patch(u, { isBanned: !u.isBanned }, u.isBanned ? `${u.name} unbanned` : `${u.name} banned`)}>
                    {u.isBanned ? "Unban" : "Ban"}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
