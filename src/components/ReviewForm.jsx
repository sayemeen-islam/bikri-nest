"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Button, Spinner, Textarea } from "./ui";

export default function ReviewForm({ orderId, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 3) return toast.error("Please write a short comment (at least 3 characters)");
    setSaving(true);
    try {
      await apiFetch("/api/reviews", { method: "POST", body: { orderId, rating, comment: comment.trim() } });
      setDone(true);
      toast.success("Review submitted — thank you!");
      onDone?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (done) return <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Thanks — your review has been submitted.</p>;

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-center gap-1" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`}>
            <Star className={`h-6 w-6 ${n <= rating ? "fill-amber-500 text-amber-500" : "text-ink/25 dark:text-white/30"}`} />
          </button>
        ))}
        <span className="ml-2 text-sm font-semibold">{rating}/5</span>
      </div>
      <Textarea label="Your review" required value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the product and the seller?" rows={3} />
      <Button type="submit" disabled={saving}>{saving ? <><Spinner /> Submitting…</> : "Submit review"}</Button>
    </form>
  );
}
