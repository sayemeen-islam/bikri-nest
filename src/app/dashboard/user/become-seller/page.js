"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch, formatDate } from "@/lib/api";
import { Badge, Button, Card, Input, PageHeader, Spinner, statusTone, Textarea } from "@/components/ui";

export default function BecomeSellerPage() {
  const [me, setMe] = useState(null);
  const [application, setApplication] = useState(undefined);
  const [form, setForm] = useState({ businessName: "", businessDescription: "", nidOrDocument: "" });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(() => {
    apiFetch("/api/users/me").then((r) => {
      setMe(r.data);
      setForm((f) => ({ businessName: f.businessName || r.data.businessName || "", businessDescription: f.businessDescription || r.data.businessDescription || "", nidOrDocument: f.nidOrDocument }));
    }).catch(() => {});
    apiFetch("/api/seller-applications/me").then((r) => setApplication(r.data)).catch(() => setApplication(null));
  }, []);
  useEffect(load, [load]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.businessDescription.trim() || !form.nidOrDocument.trim()) {
      return toast.error("Business name, description and NID/document information are required");
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/seller-applications", { method: "POST", body: form });
      toast.success("Seller application submitted — pending admin review");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!me || application === undefined) return <p className="text-sm text-ink/60"><Spinner className="mr-2 inline" /> Loading…</p>;

  const approved = me.role === "seller" && me.sellerStatus === "approved";

  return (
    <div>
      <PageHeader title="Become a Seller" subtitle="Apply to sell on BikriNest. An admin reviews your business information before seller tools unlock." />
      {approved ? (
        <Card className="max-w-xl p-6">
          <Badge tone="green">Approved seller</Badge>
          <h2 className="mt-3 font-display text-xl font-bold">{me.businessName || "Your business"}</h2>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">{me.businessDescription}</p>
          <Link href="/dashboard/seller" className="mt-4 inline-block"><Button>Go to Seller Dashboard</Button></Link>
        </Card>
      ) : application?.status === "pending" ? (
        <Card className="max-w-xl p-6">
          <Badge tone={statusTone(application.status)} className="capitalize">{application.status}</Badge>
          <h2 className="mt-3 font-display text-xl font-bold">{application.businessName}</h2>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">{application.businessDescription}</p>
          <p className="mt-3 text-sm">Submitted {formatDate(application.createdAt)}. We will update your account status once an admin reviews it — you can login and buy in the meantime, but listing tools stay locked.</p>
        </Card>
      ) : (
        <div className="max-w-xl space-y-4">
          {application?.status === "rejected" && (
            <Card className="border-red-200 p-5 text-sm">
              <Badge tone="red">Rejected {application.reviewedAt ? formatDate(application.reviewedAt) : ""}</Badge>
              <p className="mt-2">Your previous application ({application.businessName}) was not approved. You remain a buyer — you may submit a new application with updated information below.</p>
            </Card>
          )}
          <Card className="p-6">
            <form onSubmit={submit} className="space-y-4">
              <Input label="Business name" required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="e.g. Rahim's Gadget Corner" />
              <Textarea label="Business description" required value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} placeholder="What do you plan to sell, and where are you located?" />
              <Input label="NID / document information" required value={form.nidOrDocument} onChange={(e) => setForm({ ...form, nidOrDocument: e.target.value })} placeholder="NID number or document reference (admins only)" />
              <p className="text-xs text-ink/50">Your document information is only returned to admins reviewing applications — never shown publicly.</p>
              <Button type="submit" disabled={submitting}>{submitting ? <><Spinner /> Submitting…</> : "Submit application"}</Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
