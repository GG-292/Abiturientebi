"use client";
import { Button } from "@/components/ui/button";

// Root error boundary. Most common local cause: MONGODB_URI not set yet.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const noDb = /MONGODB_URI|ECONNREFUSED|querySrv|Server selection/i.test(error.message);
  return (
    <section className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-24">
      <h1 className="text-2xl font-semibold">{noDb ? "Database not connected" : "Something went wrong"}</h1>
      <p className="text-muted-foreground">
        {noDb
          ? "This page needs MongoDB. Add MONGODB_URI to .env.local and restart the dev server."
          : "Try again. If it keeps happening, check the server logs."}
      </p>
      <Button onClick={reset}>Try again</Button>
    </section>
  );
}
