"use client";

import { Button } from "@/components/ui/button";

export function PrintButton({ children }: { children: React.ReactNode }) {
  return (
    <Button
      className="no-print mx-auto mt-5 flex"
      variant="outline"
      onClick={() => window.print()}
    >
      {children}
    </Button>
  );
}
