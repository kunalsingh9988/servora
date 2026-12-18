"use client";

import { useState } from "react";
import { Pencil, Search } from "lucide-react";
import { toast } from "sonner";
import { formatINR } from "@/lib/money";
import type { MenuCategory, MenuItem } from "@/lib/types";
import { DietDot } from "@/components/guest/diet-dot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function ItemsTable({
  items,
  categories,
}: {
  items: MenuItem[];
  categories: MenuCategory[];
}) {
  const [q, setQ] = useState("");
  const [state, setState] = useState(items);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "—";

  const filtered = state.filter(
    (i) =>
      q === "" || i.name.toLowerCase().includes(q.toLowerCase()) ||
      catName(i.categoryId).toLowerCase().includes(q.toLowerCase()),
  );

  function toggle(id: string, field: "available" | "soldOut" | "published") {
    setState((s) =>
      s.map((i) => (i.id === id ? { ...i, [field]: !i[field] } : i)),
    );
    const it = state.find((i) => i.id === id);
    toast.success(
      `${it?.name}: ${field === "available" ? "availability" : field === "soldOut" ? "sold-out flag" : "publish state"} toggled (demo)`,
    );
  }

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
              <TableHead>Options</TableHead>
              <TableHead>Published</TableHead>
              <TableHead>Available</TableHead>
              <TableHead>Sold out</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((i) => (
              <TableRow key={i.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <DietDot flag={i.dietary} />
                    <div>
                      <p className="font-medium">{i.name}</p>
                      <p className="max-w-[280px] truncate text-xs text-muted-foreground">
                        {i.description}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {catName(i.categoryId)}
                </TableCell>
                <TableCell className="tabular-nums">
                  {formatINR(i.pricePaise)}
                </TableCell>
                <TableCell>
                  {(i.variants?.length ?? 0) + (i.optionGroups?.length ?? 0) > 0 ? (
                    <Badge variant="muted">
                      {(i.variants?.length ?? 0) > 0 && `${i.variants!.length} sizes `}
                      {(i.optionGroups?.length ?? 0) > 0 && `${i.optionGroups!.length} groups`}
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <Switch
                    checked={i.published}
                    onCheckedChange={() => toggle(i.id, "published")}
                    aria-label={`Publish ${i.name}`}
                  />
                </TableCell>
                <TableCell>
                  <Switch
                    checked={i.available}
                    onCheckedChange={() => toggle(i.id, "available")}
                    aria-label={`Availability of ${i.name}`}
                  />
                </TableCell>
                <TableCell>
                  <Switch
                    checked={!!i.soldOut}
                    onCheckedChange={() => toggle(i.id, "soldOut")}
                    aria-label={`Sold out ${i.name}`}
                  />
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" aria-label={`Edit ${i.name}`}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Prices are integer paise server-side; guests always re-quote at checkout.
      </p>
    </div>
  );
}
