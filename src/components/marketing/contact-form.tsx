"use client";

import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Enter a valid email"),
  venue: z.string().min(2, "Venue name is required"),
  city: z.string().min(2, "City is required"),
  message: z.string().max(1000).optional(),
});

export function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) errs[i.path[0] as string] = i.message;
      setErrors(errs);
      return;
    }
    setErrors({});
    setSent(true);
    toast.success("Request noted — demo backend pending, we'll reply by email.");
  }

  if (sent)
    return (
      <div className="rounded-lg bg-secondary p-4 text-sm text-secondary-foreground">
        Thanks! This preview doesn&apos;t send messages yet — please email{" "}
        <a className="underline" href="mailto:hello@servora.in">
          hello@servora.in
        </a>{" "}
        in the meantime.
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {[
        { id: "name", label: "Your name", type: "text" },
        { id: "email", label: "Email", type: "email" },
        { id: "venue", label: "Venue name", type: "text" },
        { id: "city", label: "City", type: "text" },
      ].map((f) => (
        <div key={f.id} className="space-y-1.5">
          <Label htmlFor={f.id}>{f.label}</Label>
          <Input id={f.id} name={f.id} type={f.type} aria-invalid={!!errors[f.id]} />
          {errors[f.id] && (
            <p className="text-xs text-destructive" role="alert">
              {errors[f.id]}
            </p>
          )}
        </div>
      ))}
      <div className="space-y-1.5">
        <Label htmlFor="message">Anything we should know? (optional)</Label>
        <Textarea id="message" name="message" rows={4} />
      </div>
      <Button type="submit" className="w-full">
        Request demo
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Form is rate-limited once the backend ships.
      </p>
    </form>
  );
}
