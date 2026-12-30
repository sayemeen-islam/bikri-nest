"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Store } from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { apiFetch, dashboardPath, uploadToImgBB, clearTokenCache } from "@/lib/api";
import { Button, Card, Input, Select, Spinner, Textarea } from "@/components/ui";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.2 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.5 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.4 14.4A7.2 7.2 0 0 1 5 12c0-.8.1-1.6.4-2.4V6.5H1.4a12 12 0 0 0 0 11z" />
      <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.4 6.5l4 3.1C6.3 6.8 8.9 4.7 12 4.7z" />
    </svg>
  );
}

function validatePassword(pw) {
  if (pw.length < 6) return "Password must be at least 6 characters";
  if (!/[A-Z]/.test(pw)) return "Password needs at least one uppercase letter";
  if (!/[a-z]/.test(pw)) return "Password needs at least one lowercase letter";
  return null;
}

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "seller" ? "seller" : "user";
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", address: "",
    accountType: initialRole, businessName: "", businessDescription: "", nidOrDocument: "",
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const isSeller = form.accountType === "seller";

  const submit = async (e) => {
    e.preventDefault();
    const pwError = validatePassword(form.password);
    if (pwError) return toast.error(pwError);
    if (isSeller && (!form.businessName.trim() || !form.businessDescription.trim() || !form.nidOrDocument.trim())) {
      return toast.error("Business name, description and NID/document information are required to sell");
    }
    setLoading(true);
    try {
      let image;
      if (file) image = await uploadToImgBB(file);
      const { error } = await signUp.email({
        name: form.name,
        email: form.email,
        password: form.password,
        image,
        role: form.accountType,
        phone: form.phone || undefined,
        address: form.address || undefined,
        businessName: isSeller ? form.businessName : undefined,
        businessDescription: isSeller ? form.businessDescription : undefined,
      });
      if (error) {
        setLoading(false);
        return toast.error(error.message || "Sign up failed");
      }
      clearTokenCache();
      if (isSeller) {
        try {
          await apiFetch("/api/seller-applications", {
            method: "POST",
            body: { businessName: form.businessName, businessDescription: form.businessDescription, nidOrDocument: form.nidOrDocument },
          });
          toast.success("Seller account created — your application is pending admin review");
        } catch (err) {
          toast.warning(`Account created. Seller application needs attention: ${err.message} — you can resubmit from Become a Seller.`);
        }
      } else {
        toast.success("Account created — welcome to BikriNest!");
      }
      try {
        const r = await apiFetch("/api/users/me");
        router.push(dashboardPath(r.data.role, r.data.sellerStatus));
      } catch {
        router.push("/dashboard/user"); // newly registered sellers are pending approval
      }
      router.refresh();
    } catch (err) {
      setLoading(false);
      toast.error(err.message || "Sign up failed");
    }
  };

  const google = async () => {
    await signIn.social({ provider: "google", callbackURL: "/" });
  };

  return (
    <div className="mx-auto grid max-w-5xl items-stretch gap-6 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
      <aside className="relative hidden overflow-hidden rounded-[2rem] bg-plum-dark text-white lg:flex lg:flex-col lg:justify-between lg:p-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-plum-dark via-plum-dark/40 to-transparent" />
        <div className="relative flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lavender text-white"><Store className="h-5 w-5" /></span>
          <span className="font-display text-xl font-black">Bikri<span className="text-lavender">Nest</span></span>
        </div>
        <div className="relative">
          <p className="font-display text-4xl font-black leading-tight">Good things,<br />second homes.</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">Buy pre-owned finds from verified sellers, or register as a seller — our admins review every application before listings go live.</p>
          <ul className="mt-5 space-y-2 text-sm text-white/85">
            <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-lavender" /> Buyers can shop immediately after registering</li>
            <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-lavender" /> Sellers need admin approval before listing</li>
            <li className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-lavender" /> Admin accounts are issued by the platform, never self-registered</li>
          </ul>
        </div>
      </aside>
      <Card className="flex flex-col justify-center p-7 sm:p-9">
        <div className="mb-6">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-pale-purple text-plum"><Store className="h-6 w-6" /></span>
          <h1 className="font-display text-3xl font-black tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-ink/60 dark:text-white/60">Buy as a user, or sell as a verified seller. Admin accounts are created by the platform team.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
          <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          <Input label="Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min. 6 chars, upper + lower case" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+880 1…" />
            <Input label="Address (optional)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Area, City" />
          </div>
          <Select label="I want to" value={form.accountType} onChange={(e) => setForm({ ...form, accountType: e.target.value })}>
            <option value="user">Buy — browse and purchase products</option>
            <option value="seller">Sell — apply to become a seller</option>
          </Select>
          {isSeller && (
            <div className="space-y-4 rounded-2xl bg-pale-purple/50 p-4 dark:bg-white/5">
              <Input label="Business name" required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="e.g. Rahim's Gadget Corner" />
              <Textarea label="Business description" required value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} placeholder="What will you sell, and from where?" />
              <Input label="NID / document information" required value={form.nidOrDocument} onChange={(e) => setForm({ ...form, nidOrDocument: e.target.value })} placeholder="NID number or document reference (reviewed by admins only)" />
            </div>
          )}
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink/80 dark:text-white/80">Profile image (optional)</span>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-pale-purple file:px-4 file:py-2 file:text-sm file:font-semibold hover:file:bg-muted" />
          </label>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? <><Spinner /> Creating account…</> : "Sign Up"}</Button>
        </form>
        <div className="my-4 flex items-center gap-3 text-xs text-ink/40 dark:text-white/45"><span className="h-px flex-1 bg-ink/10 dark:bg-white/15" /> or <span className="h-px flex-1 bg-ink/10 dark:bg-white/15" /></div>
        <Button variant="outline" className="w-full" onClick={google}><GoogleIcon /> Continue with Google</Button>
        <p className="mt-5 text-center text-sm text-ink/60 dark:text-white/60">
          Already have an account? <Link href="/sign-in" className="font-semibold text-plum dark:text-lavender">Sign in</Link>
        </p>
      </Card>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-14 text-center text-sm"><Spinner /> Loading…</div>}>
      <SignUpForm />
    </Suspense>
  );
}
