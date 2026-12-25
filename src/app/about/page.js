import Link from "next/link";
import { BadgeCheck, ShieldCheck, CreditCard, Users } from "lucide-react";
import { Button, Card, PageHeader } from "@/components/ui";

export const metadata = { title: "About Us — BikriNest", description: "BikriNest is a community marketplace for pre-owned products." };

const VALUES = [
  { icon: BadgeCheck, title: "Verified sellers", text: "Anyone can register as a buyer instantly. Sellers submit a business application that an admin reviews before selling privileges are granted." },
  { icon: ShieldCheck, title: "Moderated listings", text: "New and edited listings go through admin approval. About descriptions, conditions and photos stay honest to what buyers receive." },
  { icon: CreditCard, title: "Payments you can trust", text: "Stripe checkout is verified on our server against the order stored in MongoDB before anything is marked paid or sold." },
  { icon: Users, title: "Built for the community", text: "Reviews only come from completed, delivered purchases — so seller ratings reflect real experiences in the neighborhood." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <PageHeader title="About BikriNest" subtitle="A community buy & sell marketplace for pre-owned products — giving good things a second home while keeping buyers and sellers safe." />
      <p className="max-w-3xl text-sm leading-relaxed text-ink/70 dark:text-white/70">
        BikriNest brings together local buyers and verified sellers for pre-owned electronics, furniture, fashion, vehicles and more.
        Every seller is approved by our team, every listing is moderated before it goes public, and every payment is confirmed
        server-side through Stripe before an order moves forward. When your item arrives, you confirm delivery and can leave a
        review that helps the next buyer choose with confidence.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {VALUES.map((v) => (
          <Card key={v.title} className="p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pale-purple text-plum"><v.icon className="h-5 w-5" /></span>
            <h2 className="mt-3 font-display text-xl font-bold">{v.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/60 dark:text-white/60">{v.text}</p>
          </Card>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/listings"><Button size="lg">Explore Listings</Button></Link>
        <Link href="/sign-up?role=seller"><Button size="lg" variant="outline">Start Selling</Button></Link>
      </div>
      <p className="mt-8 text-xs leading-relaxed text-ink/50 dark:text-white/50">
        Terms in brief: sellers are responsible for accurate listings and timely shipping; buyers should inspect delivered items and
        mark orders delivered only after receiving them. BikriNest moderates listings, sellers and reviews, and can remove content or
        accounts that violate marketplace rules.
      </p>
    </div>
  );
}
