"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Send, X, MapPin, Store } from "lucide-react";
import { conditionLabel, formatPrice } from "@/lib/api";
import { Spinner } from "@/components/ui";

const WELCOME = {
  role: "assistant",
  content: "Welcome to BikriNest! Tell me what you are looking for — for example, \"a used iPhone under ৳40,000 in Dhaka\" — and I will search real listings for you. I can also explain buying, selling, payments, and reviews.",
  listings: [],
};
const SUGGESTIONS = [
  "Find a used iPhone under ৳40,000",
  "Show me furniture in Dhaka",
  "How do I sell on BikriNest?",
  "What does like-new mean?",
];

function ListingCard({ item }) {
  return (
    <Link
      href={`/listings/${item._id}`}
      className="flex gap-3 rounded-2xl border border-border bg-white p-2.5 text-left shadow-sm transition hover:shadow-plum dark:border-white/15 dark:bg-white/10"
    >
      {item.images?.[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.images[0]} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-muted"><Store className="h-5 w-5 text-plum" /></span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink dark:text-white">{item.title}</span>
        <span className="mt-0.5 block text-sm font-bold text-plum dark:text-lavender">{formatPrice(item.price)}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink/55 dark:text-white/60">
          <span>{conditionLabel(item.condition)}</span>
          {item.category && <span>· {item.category}</span>}
          {item.location && <span className="inline-flex items-center gap-0.5"><MapPin className="h-3 w-3" />{item.location}</span>}
        </span>
      </span>
    </Link>
  );
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open, sending]);

  const send = async (preset) => {
    const text = (preset ?? input).trim();
    if (!text || sending) return;
    const userMessage = { role: "user", content: text.slice(0, 1000), listings: [] };
    const history = [...messages, userMessage].slice(-10);
    setMessages(history);
    setInput("");
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ messages: history.map((m) => ({ role: m.role, content: m.content })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setMessages((prev) => [...prev, {
          role: "assistant",
          content: res.status === 401
            ? "Please sign in to use the BikriNest Assistant — then ask me again."
            : (data.error || "Sorry, something went wrong. Please try again."),
          listings: [],
        }]);
        return;
      }
      setMessages((prev) => [...prev, {
        role: "assistant",
        content: data.reply || "Here is what I found:",
        listings: Array.isArray(data.listings) ? data.listings : [],
      }]);
    } catch {
      setMessages((prev) => [...prev, {
        role: "assistant",
        content: "I could not reach the assistant. Check your connection and try again, or browse listings directly.",
        listings: [],
      }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close BikriNest Assistant" : "Open BikriNest Assistant"}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-plum text-white shadow-plum transition hover:bg-plum-dark"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <section
          aria-label="BikriNest Assistant"
          className="fixed bottom-24 right-4 z-50 flex h-[min(34rem,calc(100dvh-8rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-plum dark:border-white/15 dark:bg-coal sm:right-5"
        >
          <header className="flex items-center gap-3 bg-plum px-4 py-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20"><MessageCircle className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-bold leading-tight">BikriNest Assistant</p>
              <p className="text-xs text-white/75">Ask about products, prices, buying & selling</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-1.5 hover:bg-white/15"><X className="h-5 w-5" /></button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-background px-3.5 py-3 dark:bg-coal">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={
                  m.role === "user"
                    ? "max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-plum px-3.5 py-2.5 text-sm text-white"
                    : "max-w-[90%] space-y-2"
                }>
                  {m.role === "assistant" && (
                    <p className="whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-pale-purple/70 px-3.5 py-2.5 text-sm text-ink dark:bg-white/10 dark:text-white">{m.content}</p>
                  )}
                  {m.role === "user" && m.content}
                  {m.role === "assistant" && m.listings?.length > 0 && (
                    <div className="space-y-2">
                      {m.listings.map((item) => <ListingCard key={item._id} item={item} />)}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s} onClick={() => send(s)} disabled={sending}
                    className="rounded-full border border-plum/30 bg-white px-3 py-1.5 text-xs font-medium text-plum transition hover:bg-pale-purple disabled:opacity-50 dark:bg-white/5 dark:text-lavender dark:hover:bg-white/15"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {sending && (
              <p className="flex items-center gap-2 text-xs text-ink/55 dark:text-white/60"><Spinner /> BikriNest Assistant is thinking…</p>
            )}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="flex items-center gap-2 border-t border-border bg-surface px-3 py-2.5 dark:border-white/10 dark:bg-coal"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. used iPhone under ৳40,000 in Dhaka"
              maxLength={1000}
              disabled={sending}
              aria-label="Message BikriNest Assistant"
              className="h-10 min-w-0 flex-1 rounded-full border border-border bg-white px-3.5 text-sm outline-none focus:border-lavender focus:ring-2 focus:ring-lavender/25 disabled:opacity-60 dark:bg-coal dark:border-white/15"
            />
            <button
              type="submit" disabled={sending || !input.trim()} aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-plum text-white transition hover:bg-plum-dark disabled:opacity-50"
            >
              {sending ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </section>
      )}
    </>
  );
}
