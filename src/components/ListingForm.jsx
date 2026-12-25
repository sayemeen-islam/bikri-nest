"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { X } from "lucide-react";
import { apiFetch, publicFetch, uploadToImgBB, CONDITIONS } from "@/lib/api";
import { Button, Input, Select, Spinner, Textarea } from "./ui";

/** Create/edit listing form. New listings are submitted as pending for admin approval. */
export default function ListingForm({ initial = null }) {
  const router = useRouter();
  const editing = Boolean(initial);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: initial?.title || "", description: initial?.description || "",
    categoryId: initial?.categoryId || "", condition: initial?.condition || "used",
    price: initial?.price ?? "", location: initial?.location || "",
  });
  const [images, setImages] = useState(initial?.images || []);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    publicFetch("/api/categories")
      .then((r) => {
        setCategories(r.data);
        if (!editing && r.data.length) setForm((f) => ({ ...f, categoryId: f.categoryId || String(r.data[0]._id) }));
      })
      .catch((e) => toast.error(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFiles = (list) => {
    const arr = [...list].filter((f) => f.type.startsWith("image/") && f.size <= 10 * 1024 * 1024);
    if (arr.length !== list.length) toast.error("Only images under 10MB are allowed");
    setFiles((prev) => [...prev, ...arr].slice(0, 6));
    setPreviews((prev) => [...prev, ...arr.map((f) => URL.createObjectURL(f))].slice(0, 6));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.categoryId || !form.location.trim() || !(Number(form.price) > 0)) {
      return toast.error("Please complete all required fields with a valid price");
    }
    if (!images.length && !files.length) return toast.error("At least one product image is required");
    setSaving(true);
    try {
      let urls = [...images];
      if (files.length) {
        setUploading(true);
        for (const f of files) urls.push(await uploadToImgBB(f));
        setUploading(false);
      }
      const payload = {
        title: form.title.trim(), description: form.description.trim(),
        categoryId: form.categoryId, condition: form.condition,
        price: Number(form.price), location: form.location.trim(), images: urls,
      };
      if (editing) {
        await apiFetch(`/api/listings/${initial._id}`, { method: "PATCH", body: payload });
        toast.success("Listing updated — it will go through approval again if details changed");
        router.push("/dashboard/seller/listings");
      } else {
        await apiFetch("/api/listings", { method: "POST", body: payload });
        toast.success("Listing submitted for approval");
        router.push("/dashboard/seller/listings");
      }
      router.refresh();
    } catch (err) {
      setUploading(false);
      toast.error(err.message || "Failed to save listing");
    } finally {
      setSaving(false);
    }
  };

  const removeExisting = (url) => setImages((prev) => prev.filter((u) => u !== url));
  const removeNew = (i) => {
    setFiles((prev) => prev.filter((_, x) => x !== i));
    setPreviews((prev) => prev.filter((_, x) => x !== i));
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. iPhone 13 — 128GB, battery 91%" />
      <Textarea label="Description" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Condition details, what's included, reason for selling…" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Category" required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
          {!categories.length && <option value="">Loading categories…</option>}
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </Select>
        <Select label="Condition" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
          {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </Select>
        <Input label="Price (USD)" required type="number" min="1" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="e.g. 420" />
        <Input label="Location" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Dhanmondi, Dhaka" />
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink/80 dark:text-white/80">Product images (at least 1, up to 6)</span>
        <input
          type="file" accept="image/*" multiple
          onChange={(e) => onFiles([...(e.target.files || [])])}
          className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-pale-purple file:px-4 file:py-2 file:text-sm file:font-semibold hover:file:bg-muted"
        />
        {(images.length > 0 || previews.length > 0) && (
          <div className="mt-3 flex flex-wrap gap-3">
            {images.map((u) => (
              <span key={u} className="relative h-24 w-24 overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => removeExisting(u)} aria-label="Remove image" className="absolute right-1 top-1 rounded-full bg-ink/70 p-1 text-white"><X className="h-3.5 w-3.5" /></button>
              </span>
            ))}
            {previews.map((u, i) => (
              <span key={u} className="relative h-24 w-24 overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => removeNew(i)} aria-label="Remove image" className="absolute right-1 top-1 rounded-full bg-ink/70 p-1 text-white"><X className="h-3.5 w-3.5" /></button>
              </span>
            ))}
          </div>
        )}
      </div>

      <Button type="submit" disabled={saving || uploading}>
        {saving || uploading ? <><Spinner /> {uploading ? "Uploading images…" : "Saving…"} </> : editing ? "Save changes" : "Submit for approval"}
      </Button>
    </form>
  );
}
