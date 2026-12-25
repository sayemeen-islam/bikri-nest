"use client";
import Link from "next/link";
import { Button, Card } from "@/components/ui";

export default function ErrorPage({ error, reset }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <Card className="p-8 text-center">
        <h1 className="font-display text-2xl font-black">Something went wrong</h1>
        <p className="mt-2 text-sm text-ink/60 dark:text-white/60">
          {error?.message || "An unexpected error occurred. Please try again."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button onClick={() => reset()}>Try again</Button>
          <Link href="/"><Button variant="outline">Go home</Button></Link>
        </div>
      </Card>
    </div>
  );
}
