import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button, Card } from "@/components/ui";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <Card className="p-8 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-plum" />
        <h1 className="mt-3 font-display text-2xl font-black">You do not have access to this page</h1>
        <p className="mt-2 text-sm text-ink/60 dark:text-white/60">
          This area is restricted by role. Sign in with an account that has the right permission, or head back home.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/sign-in"><Button>Sign In</Button></Link>
          <Link href="/"><Button variant="outline">Home</Button></Link>
        </div>
      </Card>
    </div>
  );
}
