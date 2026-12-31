"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Mail, MapPin, Phone } from "lucide-react";
import { Button, Card, Input, PageHeader, Textarea } from "@/components/ui";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.includes("@") || form.message.trim().length < 10) {
      return toast.error("Please add your name, a valid email, and a message of at least 10 characters");
    }
    setSending(true);
    // Frontend-only contact form (no backend endpoint assigned): acknowledge locally.
    setTimeout(() => {
      setSending(false);
      setForm({ name: "", email: "", message: "" });
      toast.success("Message noted — our team will reply to your email shortly");
    }, 600);
  };
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <PageHeader title="Contact Us" subtitle="Questions about an order, a listing, or becoming a seller? Reach out and we will help." />
      <div className="grid gap-6 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-3 text-sm">
          <Card className="flex items-start gap-3 p-5"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-plum dark:text-lavender" /><span>House 12, Road 5, Dhanmondi,<br />Dhaka 1205, Bangladesh</span></Card>
          <Card className="flex items-start gap-3 p-5"><Phone className="mt-0.5 h-5 w-5 shrink-0 text-plum dark:text-lavender" /><span>+880 1700-000000<br /><span className="text-ink/50">Sat–Thu, 10am–8pm</span></span></Card>
          <Card className="flex items-start gap-3 p-5"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-plum dark:text-lavender" /><span>hello@bikrinest.example</span></Card>
        </div>
        <Card className="p-6">
          <form onSubmit={submit} className="space-y-4">
            <Input label="Your name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Textarea label="Message" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" />
            <Button type="submit" disabled={sending}>{sending ? "Sending…" : "Send message"}</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
