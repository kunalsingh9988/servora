"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { GripVertical, ImagePlus, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/money";
import { compressImage } from "@/lib/image";
import type { DietaryFlag } from "@/lib/types";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { useProfileHydrated } from "@/components/merchant/use-profile-hydrated";
import { useWorkspace } from "@/components/merchant/workspace-store";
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

function useWorkspaceOrNull() {
  const hydrated = useProfileHydrated();
  const profile = useMerchantProfile((s) => s.profile);
  return hydrated && profile ? true : null;
}

function Loading() {
  return (
    <div className="flex items-center justify-center py-14" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
    </div>
  );
}

function EmptyMenuCta({ what }: { what: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <ImagePlus className="h-5 w-5 text-muted-foreground" />
      </span>
      <p className="mt-4 font-display text-base font-bold">No {what} yet</p>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        Your workspace starts empty — finish onboarding to build your menu, or
        add {what} right here.
      </p>
      <Button className="mt-5" variant="outline" asChild>
        <Link href="/merchant/onboarding">Open setup wizard</Link>
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Items                                                              */
/* ------------------------------------------------------------------ */

export function WorkspaceItemsTable({ fallback }: { fallback: React.ReactNode }) {
  const mine = useWorkspaceOrNull();
  const items = useWorkspace((s) => s.items);
  const categories = useWorkspace((s) => s.categories);
  const updateItem = useWorkspace((s) => s.updateItem);
  const removeItem = useWorkspace((s) => s.removeItem);
  const [q, setQ] = useState("");

  if (mine === null) return <Loading />;
  if (!mine) return <>{fallback}</>;

  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "—";
  const filtered = items.filter(
    (i) =>
      q === "" ||
      i.name.toLowerCase().includes(q.toLowerCase()) ||
      catName(i.categoryId).toLowerCase().includes(q.toLowerCase()),
  );

  if (items.length === 0) return <EmptyMenuCta what="menu items" />;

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
                      {i.imageDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={i.imageDataUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <DietDot flag={i.dietary} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{i.name}</p>
                      {i.imageDataUrl === null && (
                        <p className="text-[10px] text-muted-foreground">no photo</p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{catName(i.categoryId)}</TableCell>
                <TableCell className="text-sm font-medium">{formatINR(i.pricePaise)}</TableCell>
                <TableCell>
                  <Switch
                    checked={i.available}
                    onCheckedChange={(v) => {
                      updateItem(i.id, { available: v });
                      toast.success(`${i.name}: ${v ? "available" : "unavailable"}`);
                    }}
                    aria-label={`Toggle availability for ${i.name}`}
                  />
                </TableCell>
                <TableCell>
                  <Switch
                    checked={i.soldOut}
                    onCheckedChange={(v) => {
                      updateItem(i.id, { soldOut: v });
                      toast.success(v ? `${i.name} marked sold out` : `${i.name} back in stock`);
                    }}
                    aria-label={`Toggle sold out for ${i.name}`}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <EditItemDialog itemId={i.id} />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        removeItem(i.id);
                        toast.success(`${i.name} removed`);
                      }}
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

function EditItemDialog({ itemId }: { itemId: string }) {
  const item = useWorkspace((s) => s.items.find((i) => i.id === itemId));
  const categories = useWorkspace((s) => s.categories);
  const updateItem = useWorkspace((s) => s.updateItem);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!item) return null;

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
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            updateItem(itemId, {
              name: String(fd.get("name") ?? item.name).trim() || item.name,
              description: String(fd.get("description") ?? ""),
              pricePaise: Math.round(parseFloat(String(fd.get("price") ?? "0")) * 100) || item.pricePaise,
              categoryId: String(fd.get("category") ?? item.categoryId),
              dietary: String(fd.get("dietary") ?? item.dietary) as DietaryFlag,
            });
            setOpen(false);
            toast.success("Item updated");
          }}
        >
          <div className="flex items-center gap-3">
            <label
              className={cn(
                "flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed bg-muted/40 text-muted-foreground transition-colors hover:border-primary hover:text-primary",
                item.imageDataUrl && "border-solid border-transparent",
              )}
            >
              {item.imageDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageDataUrl} alt="" className="h-full w-full object-cover" />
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
                    updateItem(itemId, { imageDataUrl: await compressImage(f) });
                    toast.success("Photo updated");
                  } catch {
                    toast.error("Couldn't process that image");
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Tap the tile to {item.imageDataUrl ? "replace" : "add"} a photo —
              compressed automatically.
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

/** Header "Add item" button replacement for workspace owners. */
export function WorkspaceAddItem({ fallback }: { fallback?: React.ReactNode }) {
  const mine = useWorkspaceOrNull();
  const categories = useWorkspace((s) => s.categories);
  const addItem = useWorkspace((s) => s.addItem);
  const [open, setOpen] = useState(false);
  if (!mine) return <>{fallback ?? null}</>;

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
            Create a category first —{" "}
            <Link href="/merchant/menu/categories" className="font-medium text-primary underline">
              manage categories
            </Link>
          </p>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const name = String(fd.get("name") ?? "").trim();
              const pricePaise = Math.round(parseFloat(String(fd.get("price") ?? "0")) * 100);
              if (!name || pricePaise <= 0) {
                toast.error("Name and a price above ₹0 are required");
                return;
              }
              addItem({
                categoryId: String(fd.get("category")),
                name,
                description: String(fd.get("description") ?? ""),
                pricePaise,
                dietary: String(fd.get("dietary") ?? "VEG") as DietaryFlag,
              });
              setOpen(false);
              toast.success(`${name} added`);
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
/* Categories                                                         */
/* ------------------------------------------------------------------ */

export function WorkspaceCategories({ fallback }: { fallback: React.ReactNode }) {
  const mine = useWorkspaceOrNull();
  const categories = useWorkspace((s) => s.categories);
  const items = useWorkspace((s) => s.items);
  const addCategory = useWorkspace((s) => s.addCategory);
  const renameCategory = useWorkspace((s) => s.renameCategory);
  const removeCategory = useWorkspace((s) => s.removeCategory);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  if (mine === null) return <Loading />;
  if (!mine) return <>{fallback}</>;
  if (categories.length === 0) return <EmptyMenuCta what="categories" />;

  return (
    <div className="max-w-2xl space-y-2">
      <div className="mb-4 flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && name.trim()) {
              addCategory(name.trim());
              setName("");
              toast.success("Category added");
            }
          }}
          placeholder="New category name…"
          aria-label="New category name"
        />
        <Button
          variant="outline"
          onClick={() => {
            if (!name.trim()) return;
            addCategory(name.trim());
            setName("");
            toast.success("Category added");
          }}
        >
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>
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
                    if (e.key === "Enter" && editName.trim()) {
                      renameCategory(c.id, editName.trim());
                      setEditing(null);
                      toast.success("Category renamed");
                    }
                    if (e.key === "Escape") setEditing(null);
                  }}
                  onBlur={() => setEditing(null)}
                  autoFocus
                  aria-label="Category name"
                />
              ) : (
                <p className="text-sm font-semibold">{c.name}</p>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              {items.filter((i) => i.categoryId === c.id).length} items
            </span>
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
              onClick={() => {
                removeCategory(c.id);
                toast.success(`${c.name} removed (its items went with it)`);
              }}
              aria-label={`Delete ${c.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
    </div>
  );
}
