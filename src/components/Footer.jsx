"use client";
import { useState } from "react";
import Link from "next/link";
import { Store, MapPin, Phone, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { startSellingPath } from "@/lib/api";

function FacebookIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V7.85c0-2.52 1.63-3.85 4-3.85 1.16 0 2.4.42 2.4 4.05v2.02h2.7l-.42 2.9h-2.28v7.03c4.78-.76 8.44-4.92 8.44-9.94z" />
    </svg>
  );
}
function InstagramIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
function YoutubeIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}
function XLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  const { data: session } = useSession();
  const sellPath = startSellingPath(session?.user);
  const [email, setEmail] = useState("");
  const subscribe = (e) => {
    e.preventDefault();
    if (!email.includes("@")) return toast.error("Enter a valid email to subscribe");
    toast.success("Subscribed — welcome to the BikriNest newsletter");
    setEmail("");
  };
  return (
    <footer className="mt-auto bg-plum-dark text-white">
      <div className="plum-strip" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-5 [&>*]:min-w-0">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lavender text-white"><Store className="h-5 w-5" /></span>
            <span className="font-display text-[22px] font-black">Bikri<span className="text-lavender">Nest</span></span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-white/70">
            A community marketplace for pre-owned products. Buy from verified sellers, give good things a second home, and sell what you no longer need.
          </p>
          <form onSubmit={subscribe} className="mt-5 flex w-full max-w-sm flex-col gap-2 min-[420px]:flex-row">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email for newsletter"
              className="h-10 max-[420px]:py-2.5 min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 text-sm outline-none placeholder:text-white/50 focus:border-lavender"
            />
            <button className="flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-lavender px-4 text-sm font-semibold text-white hover:bg-plum min-[420px]:w-auto"><Send className="h-4 w-4" /> Join</button>
          </form>
          <div className="mt-4 flex gap-3">
            <a href="#" aria-label="Facebook" className="rounded-full bg-white/10 p-2 hover:bg-lavender"><FacebookIcon /></a>
            <a href="#" aria-label="Instagram" className="rounded-full bg-white/10 p-2 hover:bg-lavender"><InstagramIcon /></a>
            <a href="#" aria-label="X" className="rounded-full bg-white/10 p-2 hover:bg-lavender"><XLogo /></a>
            <a href="#" aria-label="YouTube" className="rounded-full bg-white/10 p-2 hover:bg-lavender"><YoutubeIcon /></a>
          </div>
        </div>
        <div>
          <h4 className="font-display font-bold">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li><Link href="/" className="hover:text-lavender">Home</Link></li>
            <li><Link href="/listings" className="hover:text-lavender">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-lavender">Categories</Link></li>
            <li><Link href={sellPath} className="hover:text-lavender">Start Selling</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-bold">Account</h4>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li><Link href="/sign-in" className="hover:text-lavender">Sign In</Link></li>
            <li><Link href="/sign-up" className="hover:text-lavender">Register</Link></li>
            <li><Link href="/dashboard/user" className="hover:text-lavender">Buyer Dashboard</Link></li>
            <li><Link href="/dashboard/seller" className="hover:text-lavender">Seller Dashboard</Link></li>
            <li><Link href="/about" className="hover:text-lavender">About Us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-bold">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" /> House 12, Road 5, Dhanmondi, Dhaka 1205</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" /> +880 1700-000000</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0" /> hello@bikrinest.example</li>
            <li><Link href="/contact" className="hover:text-lavender">Contact Us</Link></li>
            <li><Link href="/about" className="hover:text-lavender">Terms & About</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © {new Date().getFullYear()} BikriNest. All rights reserved.
      </div>
    </footer>
  );
}
