import { Suspense } from "react";
import ConfirmationClient from "./confirmation-client";

export default function ConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4 text-ink-500">
          Loading confirmation...
        </div>
      }
    >
      <ConfirmationClient />
    </Suspense>
  );
}
