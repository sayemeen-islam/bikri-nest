"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, uploadToImgBB } from "@/lib/api";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Badge, Button, Card, Input, PageHeader, Skeleton, Spinner, Textarea } from "@/components/ui";

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", image: "" });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch("/api/admin/categories").then((r) => setCats(r.data)).catch((e) => { toast.error(e.message); setCats([]); });
  }, []);
  useEffect(load, [load]);

  const startEdit = (c) => {
    setEditingId(c._id);
    setForm({ name: c.name, description: c.description || "", image: c.image || "" });
    setFile(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Category name is required");
    setSaving(true);
    try {
      let image = form.image;
      if (file) image = await uploadToImgBB(file);
      if (editingId) {
        await apiFetch(`/api/admin/categories/${editingId}`, { method: "PATCH", body: { name: form.name.trim(), description: form.description, image } });
        toast.success("Category updated");
      } else {
        await apiFetch("/api/admin/categories", { method: "POST", body: { name: form.name.trim(), description: form.description, image } });
        toast.success("Category created");
      }
      setForm({ name: "", description: "", image: "" });
      setFile(null);
      setEditingId(null);
      load();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const patch = async (c, body, msg) => {
    try {
      await apiFetch(`/api/admin/categories/${c._id}`, { method: "PATCH", body });
      toast.success(msg);
      load();
    } catch (e) { toast.error(e.message); }
  };
  const doDelete = async () => {
    setBusy(true);
    try {
      await apiFetch(`/api/admin/categories/${toDelete._id}`, { method: "DELETE" });
      toast.success("Category deleted");
      setToDelete(null);
      load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader title="Manage Categories" subtitle="Categories load dynamically in public filters and seller listing forms. Categories with listings cannot be deleted." />
      <Card className="mb-6 p-6">
        <h2 className="mb-4 font-display text-lg font-bold">{editingId ? "Edit category" : "Create category"}</h2>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Image URL (optional)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://…" />
          <div className="sm:col-span-2"><Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1.5 block font-medium text-ink/80">…or upload an image</span>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full file:mr-3 file:rounded-full file:border-0 file:bg-pale-purple file:px-4 file:py-2 file:text-sm file:font-semibold" />
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={saving}>{saving ? <><Spinner /> Saving…</> : editingId ? "Save changes" : "Create category"}</Button>
            {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm({ name: "", description: "", image: "" }); setFile(null); }}>Cancel edit</Button>}
          </div>
        </form>
      </Card>

      {cats === null ? <Skeleton className="h-64 rounded-3xl" /> : cats.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-ink/60">No categories yet — create the first one above.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c) => (
            <Card key={c._id} className="overflow-hidden">
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image} alt="" className="h-28 w-full object-cover" />
              ) : (
                <div className="flex h-28 items-center justify-center bg-muted font-display text-lg font-bold text-plum">{c.name}</div>
              )}
              <div className="p-4">
                <p className="font-display text-base font-bold">{c.name} <Badge tone={c.isActive === false ? "gray" : "green"}>{c.isActive === false ? "Inactive" : "Active"}</Badge></p>
                <p className="mt-1 line-clamp-2 text-xs text-ink/60 dark:text-white/60">{c.description || "—"}</p>
                <p className="mt-1 text-xs text-ink/45 dark:text-white/45">{c.listingCount || 0} listings</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Button size="sm" variant="outline" className="h-7 px-3 text-xs" onClick={() => startEdit(c)}>Edit</Button>
                  <Button size="sm" variant="secondary" className="h-7 px-3 text-xs" onClick={() => patch(c, { isActive: c.isActive === false }, c.isActive === false ? "Category activated" : "Category deactivated")}>{c.isActive === false ? "Activate" : "Deactivate"}</Button>
                  <Button size="sm" variant="danger" className="h-7 px-3 text-xs" onClick={() => setToDelete(c)}>Delete</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <ConfirmDialog open={Boolean(toDelete)} onOpenChange={(o) => !o && setToDelete(null)} title="Delete this category?" description="Categories with listings cannot be deleted — the server will refuse and explain why." confirmLabel="Delete category" loading={busy} onConfirm={doDelete} />
    </div>
  );
}
