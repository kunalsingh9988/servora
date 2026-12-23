"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { GripVertical, ImagePlus, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/money";
import { compressImage } from "@/lib/image";
import { createClient } from "@/lib/supabase/client";
import type { DietaryFlag, MenuCategory, MenuItem } from "@/lib/types";
import { DietDot } from "@/components/guest/diet-dot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const publicUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/menu-images/${path}`;

async function uploadPhoto(outletId: string, itemId: string, file: File): Promise<string> {
  const compressed = await compressImage(file);
  const blob = await (await fetch(compressed)).blob();
  const supabase = createClient();
  const path = `${outletId}/${itemId}.webp`;
  const { error } = await supabase.storage
    .from("menu-images")
    .upload(path, blob, { contentType: "image/webp", upsert: true });
  if (error) throw error;
  return path;
}

/* ------------------------------------------------------------------ */
/* Items table — real CRUD against the tenant's rows                   */
/* ------------------------------------------------------------------ */

export function ItemsManager({
  outletId,
  initialItems,
  categories,
}: {
  outletId: string;
  initialItems: MenuItem[];
  categories: MenuCategory[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [items, setItems] = useState(initialItems);

  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "—";
  const filtered = items.filter(
    (i) =>
      q === "" ||
      i.name.toLowerCase().includes(q.toLowerCase()) ||
      catName(i.categoryId).toLowerCase().includes(q.toLowerCase()),
  );

  async function toggle(id: string, field: "available" | "sold_out" | "published", value: boolean, name: string) {
    const supabase = createClient();
    const { error } = await supabase.from("menu_items").update({ [field]: value }).eq("id", id);
    if (error) return toast.error("Couldn't update — try again");
    setItems((xs) =>
      xs.map((x) =>
        x.id === id
          ? { ...x, [field === "sold_out" ? "soldOut" : field]: value }
          : x,
      ),
    );
    toast.success(`${name} updated`);
  }

  async function remove(id: string, name: string) {
    const supabase = createClient();
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) return toast.error("Couldn't delete — try again");
    setItems((xs) => xs.filter((x) => x.id !== id));
    toast.success(`${name} removed`);
    router.refresh();
  }

  if (items.length === 0)
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <ImagePlus className="h-5 w-5 text-muted-foreground" />
        </span>
        <p className="mt-4 font-display text-base font-bold">No menu items yet</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Add your first dish — it shows up on the guest menu the moment you save.
        </p>
      </div>
    );

  return (
    <div>
      <div className="relative mb-4 max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search items…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="pl-9"
          type="search"
          aria-label="Search menu items"
        />
      </div>
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Available</TableHead>
              <TableHead>Sold out</TableHead>
              <TableHead className="w-20"> </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((i) => (
              <TableRow key={i.id}>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-accent">
                      {i.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={i.imageUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <DietDot flag={i.dietary} />
                      )}
                    </span>
                    <p className="truncate text-sm font-semibold">{i.name}</p>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{catName(i.categoryId)}</TableCell>
                <TableCell className="text-sm font-medium">{formatINR(i.pricePaise)}</TableCell>
                <TableCell>
                  <Switch
                    checked={i.available}
                    onCheckedChange={(v) => toggle(i.id, "available", v, i.name)}
                    aria-label={`Toggle availability for ${i.name}`}
                  />
                </TableCell>
                <TableCell>
                  <Switch
                    checked={i.soldOut ?? false}
                    onCheckedChange={(v) => toggle(i.id, "sold_out", v, i.name)}
                    aria-label={`Toggle sold out for ${i.name}`}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <EditItemDialog
                      outletId={outletId}
                      item={i}
                      categories={categories}
                      onSaved={(patch) => setItems((xs) => xs.map((x) => (x.id === i.id ? { ...x, ...patch } : x)))}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(i.id, i.name)}
                      aria-label={`Delete ${i.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function EditItemDialog({
  outletId,
  item,
  categories,
  onSaved,
}: {
  outletId: string;
  item: MenuItem;
  categories: MenuCategory[];
  onSaved: (patch: Partial<MenuItem>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [imageUrl, setImageUrl] = useState(item.imageUrl);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Edit ${item.name}`}>
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit {item.name}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const patch = {
              name: String(fd.get("name") ?? item.name).trim() || item.name,
              description: String(fd.get("description") ?? ""),
              price_paise: Math.round(parseFloat(String(fd.get("price") ?? "0")) * 100) || item.pricePaise,
              category_id: String(fd.get("category") ?? item.categoryId),
              dietary: String(fd.get("dietary") ?? item.dietary),
            };
            const supabase = createClient();
            const { error } = await supabase.from("menu_items").update(patch).eq("id", item.id);
            if (error) return toast.error("Couldn't save — try again");
            onSaved({
              name: patch.name,
              description: patch.description,
              pricePaise: patch.price_paise,
              categoryId: patch.category_id,
              dietary: patch.dietary as DietaryFlag,
            });
            setOpen(false);
            toast.success("Item updated");
          }}
        >
          <div className="flex items-center gap-3">
            <label
              className={cn(
                "flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed bg-muted/40 text-muted-foreground transition-colors hover:border-primary hover:text-primary",
                imageUrl && "border-solid border-transparent",
              )}
            >
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="" className="h-full w-full object-cover" />
              ) : busy ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              ) : (
                <ImagePlus className="h-5 w-5" />
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setBusy(true);
                  try {
                    const path = await uploadPhoto(outletId, item.id, f);
                    const supabase = createClient();
                    await supabase.from("menu_items").update({ image_path: path }).eq("id", item.id);
                    setImageUrl(publicUrl(path));
                    onSaved({ imageUrl: publicUrl(path) });
                    toast.success("Photo updated");
                  } catch {
                    toast.error("Couldn't upload that image");
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Tap the tile to {imageUrl ? "replace" : "add"} a photo — compressed automatically.
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ei-name">Name</Label>
            <Input id="ei-name" name="name" defaultValue={item.name} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ei-price">Price (₹)</Label>
              <Input id="ei-price" name="price" inputMode="decimal" defaultValue={(item.pricePaise / 100).toString()} />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select name="dietary" defaultValue={item.dietary}>
                <SelectTrigger aria-label="Dietary type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="VEG">Veg</SelectItem>
                  <SelectItem value="NON_VEG">Non-veg</SelectItem>
                  <SelectItem value="EGG">Egg</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select name="category" defaultValue={item.categoryId}>
              <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ei-desc">Description</Label>
            <Textarea id="ei-desc" name="description" rows={2} defaultValue={item.description} />
          </div>
          <Button type="submit" className="w-full">Save changes</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Header "Add item" — real insert                                     */
/* ------------------------------------------------------------------ */

export function AddItemButton({
  outletId,
  categories,
}: {
  outletId: string;
  categories: MenuCategory[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> Add item
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a dish</DialogTitle>
        </DialogHeader>
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Create a category first — open the Categories tab.
          </p>
        ) : (
          <form
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const name = String(fd.get("name") ?? "").trim();
              const pricePaise = Math.round(parseFloat(String(fd.get("price") ?? "0")) * 100);
              if (!name || pricePaise <= 0) {
                toast.error("Name and a price above ₹0 are required");
                return;
              }
              const supabase = createClient();
              const { error } = await supabase.from("menu_items").insert({
                outlet_id: outletId,
                category_id: String(fd.get("category")),
                name,
                description: String(fd.get("description") ?? ""),
                price_paise: pricePaise,
                dietary: String(fd.get("dietary") ?? "VEG"),
              });
              if (error) return toast.error("Couldn't save — try again");
              setOpen(false);
              toast.success(`${name} added — it's live on the guest menu`);
              router.refresh();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="ai-name">Dish name</Label>
              <Input id="ai-name" name="name" placeholder="e.g. Paneer butter masala" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ai-price">Price (₹)</Label>
                <Input id="ai-price" name="price" inputMode="decimal" placeholder="249" />
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select name="dietary" defaultValue="VEG">
                  <SelectTrigger aria-label="Dietary type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VEG">Veg</SelectItem>
                    <SelectItem value="NON_VEG">Non-veg</SelectItem>
                    <SelectItem value="EGG">Egg</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select name="category" defaultValue={categories[0].id}>
                <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ai-desc">Description <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Textarea id="ai-desc" name="description" rows={2} />
            </div>
            <Button type="submit" className="w-full">Add to menu</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Categories manager                                                  */
/* ------------------------------------------------------------------ */

export function CategoriesManager({
  outletId,
  initialCategories,
  itemCounts,
}: {
  outletId: string;
  initialCategories: MenuCategory[];
  itemCounts: Record<string, number>;
}) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  async function add() {
    const v = name.trim();
    if (!v) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from("menu_categories")
      .insert({ outlet_id: outletId, name: v, sort_order: categories.length + 1 })
      .select()
      .single();
    if (error) return toast.error("Couldn't save — try again");
    setCategories((c) => [...c, { id: data.id, outletId, name: data.name, sortOrder: data.sort_order, published: true }]);
    setName("");
    toast.success("Category added");
    router.refresh();
  }

  async function rename(id: string) {
    const v = editName.trim();
    if (!v) return setEditing(null);
    const supabase = createClient();
    const { error } = await supabase.from("menu_categories").update({ name: v }).eq("id", id);
    if (error) return toast.error("Couldn't rename — try again");
    setCategories((cs) => cs.map((c) => (c.id === id ? { ...c, name: v } : c)));
    setEditing(null);
    toast.success("Category renamed");
    router.refresh();
  }

  async function remove(id: string, catName: string) {
    const supabase = createClient();
    const { error } = await supabase.from("menu_categories").delete().eq("id", id);
    if (error) return toast.error("Couldn't delete — try again");
    setCategories((cs) => cs.filter((c) => c.id !== id));
    toast.success(`${catName} removed (its items went with it)`);
    router.refresh();
  }

  return (
    <div className="max-w-2xl space-y-2">
      <div className="mb-4 flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="New category name…"
          aria-label="New category name"
        />
        <Button variant="outline" onClick={add}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>
      {categories.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed py-14 text-center">
          <p className="font-display text-base font-bold">No categories yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Categories order the guest menu — Starters, Mains, Beverages…
          </p>
        </div>
      )}
      {[...categories]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((c) => (
          <div key={c.id} className="flex items-center gap-3 rounded-xl border bg-card p-4">
            <GripVertical className="h-4 w-4 text-muted-foreground/50" />
            <div className="flex-1">
              {editing === c.id ? (
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") rename(c.id);
                    if (e.key === "Escape") setEditing(null);
                  }}
                  onBlur={() => rename(c.id)}
                  autoFocus
                  aria-label="Category name"
                />
              ) : (
                <p className="text-sm font-semibold">{c.name}</p>
              )}
            </div>
            <span className="text-xs text-muted-foreground">{itemCounts[c.id] ?? 0} items</span>
            <Badge variant="success">Published</Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setEditing(c.id);
                setEditName(c.name);
              }}
              aria-label={`Rename ${c.name}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => remove(c.id, c.name)}
              aria-label={`Delete ${c.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
    </div>
  );
}
