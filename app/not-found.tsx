import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-xs uppercase tracking-[0.2em] text-ink-500">404</p>
      <h1 className="font-serif text-4xl text-ink-900">Page not found</h1>
      <p className="text-ink-500">This page may have moved. Browse the full collection instead.</p>
      <Link href="/products">
        <Button>Go to Shop</Button>
      </Link>
    </div>
  );
}
