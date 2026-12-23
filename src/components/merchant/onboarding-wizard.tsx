"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  LayoutGrid,
  Leaf,
  Plus,
  QrCode,
  Sparkles,
  Store,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/money";
import { compressImage } from "@/lib/image";
import { createClient } from "@/lib/supabase/client";
import type { DietaryFlag, PointType } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STEPS = [
  { key: "welcome", label: "Welcome", icon: Sparkles },
  { key: "tables", label: "Tables", icon: LayoutGrid },
  { key: "categories", label: "Categories", icon: UtensilsCrossed },
  { key: "items", label: "Menu items", icon: Leaf },
  { key: "photos", label: "Photos", icon: ImagePlus },
  { key: "qr", label: "QR codes", icon: QrCode },
] as const;

const CATEGORY_SUGGESTIONS = ["Starters", "Mains", "Breads & Rice", "Desserts", "Beverages"];

export interface WizardData {
  outletId: string;
  businessName: string;
  points: { id: string; label: string; type: string; seats: number; qrToken: string | null }[];
  categories: { id: string; name: string; sortOrder: number }[];
  items: {
    id: string;
    categoryId: string;
    name: string;
    description: string;
    pricePaise: number;
    dietary: DietaryFlag;
    imagePath: string | null;
  }[];
}

function parseRupees(v: string): number {
  const n = Math.round(parseFloat(v.replace(/[^\d.]/g, "")) * 100);
  return Number.isFinite(n) ? n : 0;
}

const qrToken = () =>
  `wsqr_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;

/**
 * The real onboarding wizard — every step writes straight to Supabase with
 * the owner's session (RLS-scoped to their tenant). Progress is durable:
 * leaving and returning resumes where they stopped.
 */
export function OnboardingWizard({ initial, step: initialStep }: { initial: WizardData; step: number }) {
  const [step, setStep] = useState(initialStep);

  function go(next: number) {
    const clamped = Math.max(0, Math.min(STEPS.length - 1, next));
    setStep(clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const pct = Math.round((step / (STEPS.length - 1)) * 100);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm">
          <p className="font-semibold">
            Step {step + 1} of {STEPS.length} — {STEPS[step].label}
          </p>
          <p className="text-muted-foreground">{pct}%</p>
        </div>
        <Progress value={pct} className="mt-2" />
        <div className="mt-3 flex justify-between">
          {STEPS.map((s, i) => (
            <button
              key={s.key}
              onClick={() => go(i)}
              className={cn(
                "flex flex-col items-center gap-1 text-[10px] font-medium",
                i === step
                  ? "text-primary"
                  : i < step
                    ? "text-success"
                    : "text-muted-foreground/60",
              )}
              aria-current={i === step ? "step" : undefined}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border",
                  i === step && "border-primary bg-primary text-primary-foreground",
                  i < step && "border-success/40 bg-success/10 text-success",
                  i > step && "border-border bg-muted text-muted-foreground/50",
                )}
              >
                {i < step ? <CheckCircle2 className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
              </span>
              <span className="hidden sm:block">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {step === 0 && <WelcomeStep onNext={() => go(1)} businessName={initial.businessName} />}
      {step === 1 && <TablesStep data={initial} onNext={() => go(2)} onBack={() => go(0)} />}
      {step === 2 && <CategoriesStep data={initial} onNext={() => go(3)} onBack={() => go(1)} />}
      {step === 3 && <ItemsStep data={initial} onNext={() => go(4)} onBack={() => go(2)} />}
      {step === 4 && <PhotosStep data={initial} onNext={() => go(5)} onBack={() => go(3)} />}
      {step === 5 && <QrStep data={initial} onBack={() => go(4)} />}
    </div>
  );
}

/* ---------------------------------------------------------------- */

function WelcomeStep({ onNext, businessName }: { onNext: () => void; businessName: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center p-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Store className="h-7 w-7" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-bold">
          Let&apos;s set up {businessName}
        </h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Five quick steps: your tables, your menu, photos of your dishes — and
          we finish by generating the QR codes your guests will scan to order.
          Everything saves as you go.
        </p>
        <div className="mt-6 grid w-full gap-2 text-left sm:grid-cols-2">
          {[
            { icon: LayoutGrid, t: "Tables & counters", d: "How many service points you have" },
            { icon: UtensilsCrossed, t: "Menu categories", d: "Starters, mains, beverages…" },
            { icon: Leaf, t: "Your dishes", d: "Names, prices, veg / non-veg" },
            { icon: QrCode, t: "QR generation", d: "Print-ready codes per table" },
          ].map((f) => (
            <div key={f.t} className="flex items-start gap-3 rounded-xl border p-3">
              <f.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">{f.t}</p>
                <p className="text-xs text-muted-foreground">{f.d}</p>
              </div>
            </div>
          ))}
        </div>
        <Button size="lg" className="mt-8" onClick={onNext}>
          Start setup <ArrowRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}

/* ---------------------------------------------------------------- */

function TablesStep({
  data,
  onNext,
  onBack,
}: {
  data: WizardData;
  onNext: () => void;
  onBack: () => void;
}) {
  const router = useRouter();
  const [points, setPoints] = useState(data.points);
  const [count, setCount] = useState("8");
  const [prefix, setPrefix] = useState("Table");
  const [seats, setSeats] = useState("4");
  const [customLabel, setCustomLabel] = useState("");
  const [customType, setCustomType] = useState<PointType>("COUNTER");
  const [busy, setBusy] = useState(false);

  async function quickAdd() {
    const n = parseInt(count, 10);
    if (!Number.isFinite(n) || n < 1 || n > 60) {
      toast.error("Enter a count between 1 and 60");
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const start = points.filter((p) => p.type === "TABLE").length;
    const rows = Array.from({ length: n }, (_, i) => ({
      outlet_id: data.outletId,
      type: "TABLE",
      label: `${prefix.trim() || "Table"} ${start + i + 1}`,
      seats: parseInt(seats, 10) || 4,
    }));
    const { data: inserted, error } = await supabase.from("service_points").insert(rows).select();
    setBusy(false);
    if (error) return toast.error("Couldn't save — check your connection");
    setPoints((p) => [
      ...p,
      ...(inserted ?? []).map((r) => ({ id: r.id, label: r.label, type: r.type, seats: r.seats, qrToken: r.qr_token })),
    ]);
    toast.success(`${n} tables added`);
    router.refresh();
  }

  async function addCustom() {
    if (!customLabel.trim()) return toast.error("Give the point a label");
    setBusy(true);
    const supabase = createClient();
    const { data: inserted, error } = await supabase
      .from("service_points")
      .insert({
        outlet_id: data.outletId,
        type: customType,
        label: customLabel.trim(),
        seats: customType === "COUNTER" ? 0 : 2,
      })
      .select()
      .single();
    setBusy(false);
    if (error) return toast.error("Couldn't save — try again");
    setPoints((p) => [...p, { id: inserted.id, label: inserted.label, type: inserted.type, seats: inserted.seats, qrToken: inserted.qr_token }]);
    setCustomLabel("");
    toast.success("Service point added");
    router.refresh();
  }

  async function remove(id: string, label: string) {
    const supabase = createClient();
    const { error } = await supabase.from("service_points").delete().eq("id", id);
    if (error) return toast.error("Couldn't remove — try again");
    setPoints((p) => p.filter((x) => x.id !== id));
    toast.success(`${label} removed`);
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="font-display text-xl font-bold">Tables &amp; service points</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every table, counter or room guests order from. Each one gets its own
          QR code at the end.
        </p>

        <div className="mt-5 rounded-xl border bg-muted/40 p-4">
          <p className="text-sm font-semibold">Quick add</p>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ob-count">How many?</Label>
              <Input id="ob-count" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-prefix">Label</Label>
              <Input id="ob-prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="Table" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ob-seats">Seats each</Label>
              <Input id="ob-seats" inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value)} />
            </div>
          </div>
          <Button className="mt-3" size="sm" onClick={quickAdd} disabled={busy}>
            <Plus className="h-4 w-4" /> Add {count || "…"} tables
          </Button>
        </div>

        <div className="mt-3 rounded-xl border p-4">
          <p className="text-sm font-semibold">Add a counter, room or special point</p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div className="min-w-40 flex-1 space-y-1.5">
              <Label htmlFor="ob-custom">Label</Label>
              <Input
                id="ob-custom"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder="e.g. Takeaway counter, Room 204"
              />
            </div>
            <Select value={customType} onValueChange={(v) => setCustomType(v as PointType)}>
              <SelectTrigger className="w-32" aria-label="Point type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TABLE">Table</SelectItem>
                <SelectItem value="COUNTER">Counter</SelectItem>
                <SelectItem value="ROOM">Room</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={addCustom} disabled={busy}>
              <Plus className="h-4 w-4" /> Add point
            </Button>
          </div>
        </div>

        {points.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold">
              Your service points <Badge variant="muted" className="ml-1">{points.length}</Badge>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {points.map((t) => (
                <span
                  key={t.id}
                  className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-sm"
                >
                  {t.label}
                  <span className="text-[10px] uppercase text-muted-foreground">{t.type.toLowerCase()}</span>
                  <button
                    onClick={() => remove(t.id, t.label)}
                    className="text-muted-foreground transition-colors hover:text-destructive"
                    aria-label={`Remove ${t.label}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <StepNav
          onBack={onBack}
          onNext={() => {
            if (points.length === 0) {
              toast.error("Add at least one table or counter to continue");
              return;
            }
            onNext();
          }}
          nextLabel="Continue to categories"
        />
      </CardContent>
    </Card>
  );
}

/* ---------------------------------------------------------------- */

function CategoriesStep({
  data,
  onNext,
  onBack,
}: {
  data: WizardData;
  onNext: () => void;
  onBack: () => void;
}) {
  const router = useRouter();
  const [categories, setCategories] = useState(data.categories);
  const [name, setName] = useState("");

  async function add(n: string) {
    const v = n.trim();
    if (!v) return;
    if (categories.some((c) => c.name.toLowerCase() === v.toLowerCase())) {
      toast.error(`"${v}" already exists`);
      return;
    }
    const supabase = createClient();
    const { data: inserted, error } = await supabase
      .from("menu_categories")
      .insert({ outlet_id: data.outletId, name: v, sort_order: categories.length + 1 })
      .select()
      .single();
    if (error) return toast.error("Couldn't save — try again");
    setCategories((c) => [...c, { id: inserted.id, name: inserted.name, sortOrder: inserted.sort_order }]);
    setName("");
    router.refresh();
  }

  async function remove(id: string, catName: string) {
    const supabase = createClient();
    const { error } = await supabase.from("menu_categories").delete().eq("id", id);
    if (error) return toast.error("Couldn't remove — try again");
    setCategories((c) => c.filter((x) => x.id !== id));
    toast.success(`${catName} removed (its items went with it)`);
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="font-display text-xl font-bold">Menu categories</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The sections guests browse — Starters, Mains, Beverages…
        </p>

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Tap to add a common section
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {CATEGORY_SUGGESTIONS.filter(
              (sug) => !categories.some((c) => c.name.toLowerCase() === sug.toLowerCase()),
            ).map((s) => (
              <button
                key={s}
                onClick={() => add(s)}
                className="rounded-full border border-dashed px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add(name))}
            placeholder="e.g. Chef's specials"
            aria-label="New category name"
          />
          <Button variant="outline" onClick={() => add(name)}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>

        {categories.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {categories.map((c, i) => (
              <li key={c.id} className="flex items-center gap-3 rounded-xl border bg-card px-4 py-2.5">
                <span className="font-display text-xs font-bold text-muted-foreground">{i + 1}</span>
                <span className="flex-1 text-sm font-medium">{c.name}</span>
                <button
                  onClick={() => remove(c.id, c.name)}
                  className="text-muted-foreground transition-colors hover:text-destructive"
                  aria-label={`Remove ${c.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <StepNav
          onBack={onBack}
          onNext={() => {
            if (categories.length === 0) {
              toast.error("Add at least one category to continue");
              return;
            }
            onNext();
          }}
          nextLabel="Continue to menu items"
        />
      </CardContent>
    </Card>
  );
}

/* ---------------------------------------------------------------- */

function ItemsStep({
  data,
  onNext,
  onBack,
}: {
  data: WizardData;
  onNext: () => void;
  onBack: () => void;
}) {
  const router = useRouter();
  const [items, setItems] = useState(data.items);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState(data.categories[0]?.id ?? "");
  const [dietary, setDietary] = useState<DietaryFlag>("VEG");
  const [description, setDescription] = useState("");

  const cat = data.categories.find((c) => c.id === categoryId) ?? data.categories[0];

  async function add() {
    const pricePaise = parseRupees(price);
    if (!name.trim()) return toast.error("Give the dish a name");
    if (!cat) return toast.error("Pick a category");
    if (pricePaise <= 0) return toast.error("Enter a price above ₹0");
    const supabase = createClient();
    const { data: inserted, error } = await supabase
      .from("menu_items")
      .insert({
        outlet_id: data.outletId,
        category_id: cat.id,
        name: name.trim(),
        description: description.trim(),
        price_paise: pricePaise,
        dietary,
      })
      .select()
      .single();
    if (error) return toast.error("Couldn't save — try again");
    setItems((it) => [
      ...it,
      {
        id: inserted.id,
        categoryId: inserted.category_id,
        name: inserted.name,
        description: inserted.description,
        pricePaise: inserted.price_paise,
        dietary: inserted.dietary as DietaryFlag,
        imagePath: inserted.image_path,
      },
    ]);
    toast.success(`${name.trim()} added to ${cat.name}`);
    setName("");
    setPrice("");
    setDescription("");
    router.refresh();
  }

  async function remove(id: string, itemName: string) {
    const supabase = createClient();
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) return toast.error("Couldn't remove — try again");
    setItems((it) => it.filter((x) => x.id !== id));
    toast.success(`${itemName} removed`);
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="font-display text-xl font-bold">Your dishes</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Name, price and category per dish. Add as many as you like — you can
          always edit the menu later.
        </p>

        <div className="mt-5 rounded-xl border bg-muted/40 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="ob-iname">Dish name</Label>
              <Input id="ob-iname" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Paneer butter masala" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ob-iprice">Price (₹)</Label>
                <Input id="ob-iprice" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="249" />
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={dietary} onValueChange={(v) => setDietary(v as DietaryFlag)}>
                  <SelectTrigger aria-label="Dietary type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VEG">Veg</SelectItem>
                    <SelectItem value="NON_VEG">Non-veg</SelectItem>
                    <SelectItem value="EGG">Egg</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Category</Label>
              <Select value={cat?.id} onValueChange={setCategoryId}>
                <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {data.categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="ob-idesc">Description <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Textarea
                id="ob-idesc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="One line that sells the dish — guests read this"
                rows={2}
              />
            </div>
          </div>
          <Button className="mt-3" size="sm" onClick={add}>
            <Plus className="h-4 w-4" /> Add to menu
          </Button>
        </div>

        {items.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold">
              On the menu <Badge variant="muted" className="ml-1">{items.length}</Badge>
            </p>
            <ul className="mt-2 divide-y rounded-xl border">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{i.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {data.categories.find((c) => c.id === i.categoryId)?.name ?? "—"} · {i.dietary.toLowerCase().replace("_", "-")}
                    </span>
                  </span>
                  <span className="text-sm font-semibold">{formatINR(i.pricePaise)}</span>
                  <button
                    onClick={() => remove(i.id, i.name)}
                    className="text-muted-foreground transition-colors hover:text-destructive"
                    aria-label={`Remove ${i.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <StepNav
          onBack={onBack}
          onNext={() => {
            if (items.length === 0) {
              toast.error("Add at least one dish — guests need something to order");
              return;
            }
            onNext();
          }}
          nextLabel="Continue to photos"
        />
      </CardContent>
    </Card>
  );
}

/* ---------------------------------------------------------------- */

function PhotosStep({
  data,
  onNext,
  onBack,
}: {
  data: WizardData;
  onNext: () => void;
  onBack: () => void;
}) {
  const router = useRouter();
  const [items, setItems] = useState(data.items);
  const [busy, setBusy] = useState<string | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const withPhoto = items.filter((i) => i.imagePath).length;
  const publicUrl = (path: string) =>
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/menu-images/${path}`;

  async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
    const res = await fetch(dataUrl);
    return res.blob();
  }

  async function pick(itemId: string, file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("That's not an image file");
      return;
    }
    setBusy(itemId);
    try {
      const compressed = await compressImage(file);
      const blob = await dataUrlToBlob(compressed);
      const supabase = createClient();
      const path = `${data.outletId}/${itemId}.webp`;
      const { error: uerr } = await supabase.storage
        .from("menu-images")
        .upload(path, blob, { contentType: "image/webp", upsert: true });
      if (uerr) throw uerr;
      const { error: derr } = await supabase
        .from("menu_items")
        .update({ image_path: path })
        .eq("id", itemId);
      if (derr) throw derr;
      setItems((it) => it.map((x) => (x.id === itemId ? { ...x, imagePath: path } : x)));
      toast.success("Photo added");
      router.refresh();
    } catch {
      toast.error("Couldn't upload that image — try another one");
    } finally {
      setBusy(null);
    }
  }

  async function removePhoto(itemId: string) {
    const supabase = createClient();
    await supabase.from("menu_items").update({ image_path: null }).eq("id", itemId);
    setItems((it) => it.map((x) => (x.id === itemId ? { ...x, imagePath: null } : x)));
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="font-display text-xl font-bold">Dish photos</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Optional but powerful — dishes with photos sell noticeably more.
          Photos are compressed automatically so menus load fast on any network.
        </p>

        <ul className="mt-5 space-y-2">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3 rounded-xl border p-3">
              <button
                onClick={() => inputRefs.current[i.id]?.click()}
                className={cn(
                  "relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed bg-muted/40 text-muted-foreground transition-colors hover:border-primary hover:text-primary",
                  i.imagePath && "border-solid border-transparent",
                )}
                aria-label={i.imagePath ? `Change photo for ${i.name}` : `Add photo for ${i.name}`}
              >
                {i.imagePath ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={publicUrl(i.imagePath)} alt="" className="h-full w-full object-cover" />
                ) : busy === i.id ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                ) : (
                  <ImagePlus className="h-5 w-5" />
                )}
              </button>
              <input
                ref={(el) => {
                  inputRefs.current[i.id] = el;
                }}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => pick(i.id, e.target.files?.[0])}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{i.name}</p>
                <p className="text-xs text-muted-foreground">
                  {i.imagePath ? "Photo added — tap to replace" : "No photo yet"}
                </p>
              </div>
              {i.imagePath && (
                <button
                  onClick={() => removePhoto(i.id)}
                  className="text-muted-foreground transition-colors hover:text-destructive"
                  aria-label={`Remove photo for ${i.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>

        <StepNav
          onBack={onBack}
          onNext={onNext}
          nextLabel={withPhoto === 0 ? "Skip for now" : "Review & generate QR codes"}
          skipNote={withPhoto === 0 ? "You can add photos later from Menu → items" : undefined}
        />
      </CardContent>
    </Card>
  );
}

/* ---------------------------------------------------------------- */

function QrStep({ data, onBack }: { data: WizardData; onBack: () => void }) {
  const router = useRouter();
  const [done, setDone] = useState(data.points.every((p) => p.qrToken) && data.points.length > 0);
  const [busy, setBusy] = useState(false);

  const ready = data.points.length > 0 && data.categories.length > 0 && data.items.length > 0;

  async function generate() {
    setBusy(true);
    const supabase = createClient();
    for (const p of data.points) {
      if (p.qrToken) continue;
      const { error } = await supabase
        .from("service_points")
        .update({ qr_token: qrToken() })
        .eq("id", p.id);
      if (error) {
        setBusy(false);
        toast.error("Couldn't generate — try again");
        return;
      }
    }
    setBusy(false);
    setDone(true);
    toast.success("QR codes generated — print them from the QR page");
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-6">
        {!done ? (
          <>
            <h2 className="font-display text-xl font-bold">Review &amp; go live</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Everything checks out — generate your QR codes and{" "}
              {data.businessName} is ready for its first order.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              {[
                { n: data.points.length, label: "service points" },
                { n: data.items.length, label: "menu items" },
                { n: data.items.filter((i) => i.imagePath).length, label: "with photos" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border bg-muted/40 p-4 text-center">
                  <p className="font-display text-2xl font-bold">{s.n}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between gap-3">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button size="lg" disabled={!ready || busy} onClick={generate}>
                <QrCode className="h-4 w-4" /> {busy ? "Generating…" : "Generate QR codes"}
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center py-4 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="h-9 w-9" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold">
              {data.businessName} is live
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {data.points.length} QR codes generated. Print them, place them on
              your tables — or scan one right now to walk through the exact
              guest experience: browse your menu, order, watch it reach the
              kitchen in real time.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <Button size="lg" asChild>
                <Link href="/merchant/qr">
                  <QrCode className="h-4 w-4" /> View &amp; print QR codes
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/merchant/overview">Open dashboard</Link>
              </Button>
            </div>
            <p className="mt-5 text-xs text-muted-foreground">
              Tables, menu and photos stay editable anytime from the dashboard.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------------------------------------------------------------- */

function StepNav({
  onBack,
  onNext,
  nextLabel,
  skipNote,
}: {
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
  skipNote?: string;
}) {
  return (
    <div className="mt-6 flex items-center justify-between gap-3">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>
      <div className="flex flex-col items-end gap-1">
        <Button onClick={onNext}>
          {nextLabel} <ArrowRight className="h-4 w-4" />
        </Button>
        {skipNote && <p className="text-[11px] text-muted-foreground">{skipNote}</p>}
      </div>
    </div>
  );
}
