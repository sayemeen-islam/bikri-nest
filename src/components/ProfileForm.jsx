"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, uploadToImgBB } from "@/lib/api";
import { Badge, Button, Card, Input, Spinner, Textarea } from "./ui";

export default function ProfileForm({ isSeller = false }) {
  const [me, setMe] = useState(null);
  const [form, setForm] = useState({ name: "", image: "", phone: "", address: "", businessName: "", businessDescription: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch("/api/users/me")
      .then((r) => {
        setMe(r.data);
        setForm({
          name: r.data.name || "", image: r.data.image || "", phone: r.data.phone || "", address: r.data.address || "",
          businessName: r.data.businessName || "", businessDescription: r.data.businessDescription || "",
        });
        setPreview(r.data.image || "");
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  const onFile = (f) => {
    setFile(f);
    if (f) setPreview(URL.createObjectURL(f));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: form.name, phone: form.phone, address: form.address };
      if (isSeller) { payload.businessName = form.businessName; payload.businessDescription = form.businessDescription; }
      if (file) payload.image = await uploadToImgBB(file);
      else if (form.image) payload.image = form.image;
      const r = await apiFetch("/api/users/me", { method: "PATCH", body: payload });
      setMe(r.data);
      setFile(null);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-ink/60">Loading profile…</p>;
  if (!me) return null;

  return (
    <Card className="max-w-xl p-6">
      <form onSubmit={save} className="space-y-4">
        <div className="flex items-center gap-4">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Profile" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-lavender text-xl font-bold text-white">{form.name?.[0]?.toUpperCase() || "U"}</span>
          )}
          <label className="cursor-pointer rounded-full border border-plum/30 px-4 py-2 text-sm font-semibold text-plum hover:bg-pale-purple dark:text-white">
            Change photo
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <Badge tone="plum" className="capitalize">{me.role}{me.role === "seller" ? ` · ${me.sellerStatus || ""}` : ""}</Badge>
        </div>
        <Input label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <Input label="Email" value={me.email} disabled />
        <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+880 1…" />
        <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House / Road / Area, City" />
        {isSeller && (
          <>
            <Input label="Business name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="e.g. Rahim's Gadget Corner" />
            <Textarea label="Business description" value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} placeholder="What do you sell, and where?" />
          </>
        )}
        <p className="text-xs text-ink/50 dark:text-white/50">Role, seller approval and account status cannot be changed from profile settings.</p>
        <Button type="submit" disabled={saving}>{saving ? <><Spinner /> Saving…</> : "Save changes"}</Button>
      </form>
    </Card>
  );
}
