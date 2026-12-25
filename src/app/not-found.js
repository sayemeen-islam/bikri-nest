import Link from "next/link";
import { Button, EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20">
      <EmptyState
        title="404 — this page is not on the nest"
        message="The page you asked for was moved, sold, or never listed. Head back to browse what's available."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/"><Button>Home</Button></Link>
            <Link href="/listings"><Button variant="outline">Browse Listings</Button></Link>
          </div>
        }
      />
    </div>
  );
}
