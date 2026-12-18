"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function FeedbackForm() {
  const { t } = useLang();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);

  if (done)
    return (
      <div className="px-4 py-24 text-center">
        <Star className="mx-auto h-10 w-10 fill-warning text-warning" />
        <h1 className="mt-4 font-display text-xl font-bold">
          {t("feedback.thanks")}
        </h1>
      </div>
    );

  return (
    <div className="p-4">
      <h1 className="font-display text-xl font-bold">{t("feedback.title")}</h1>

      <div className="mt-6 flex justify-center gap-2" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => setRating(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            className="rounded-lg p-1.5"
          >
            <Star
              className={cn(
                "h-9 w-9 transition-colors",
                (hover || rating) >= n
                  ? "fill-warning text-warning"
                  : "text-muted-foreground/40",
              )}
            />
          </button>
        ))}
      </div>

      <div className="mt-6">
        <Label htmlFor="comment">{t("feedback.comment")}</Label>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value.slice(0, 500))}
          rows={4}
          maxLength={500}
          className="mt-1.5"
        />
        <p className="mt-1 text-right text-xs text-muted-foreground">
          {comment.length}/500
        </p>
      </div>

      <Button
        className="mt-4 h-12 w-full"
        disabled={rating === 0}
        onClick={() => {
          setDone(true);
          toast.success(t("feedback.thanks"));
        }}
      >
        {t("feedback.submit")}
      </Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Optional — no contact details required.
      </p>
    </div>
  );
}
