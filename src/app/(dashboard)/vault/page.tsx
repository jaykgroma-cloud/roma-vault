"use client";

import { useMemo, useState } from "react";
import {
  ExternalLink,
  Eye,
  KeyRound,
  Layers,
  Lock,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ItemEditorDialog } from "@/components/vault/item-editor-dialog";
import { VaultDetailSheet } from "@/components/vault/vault-detail-sheet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  canAdd,
  canEditOrDelete,
  useVaultPreview,
} from "@/context/vault-preview-context";
import { cn } from "@/lib/utils";
import type { UserRole, VaultItem } from "@/types/vault";

const ROLE_ACCESS_SUMMARY: Record<
  UserRole,
  { title: string; detail: string; accentClass: string }
> = {
  ADMIN: {
    title: "Full Control",
    detail: "All records + Admin Panel",
    accentClass: "bg-roma-gold-soft text-roma-navy border-roma-gold/50",
  },
  SUPERVISOR: {
    title: "Manage All",
    detail: "Add, edit & delete all records",
    accentClass: "bg-secondary text-secondary-foreground border-primary/20",
  },
  OPERATOR: {
    title: "Own Records",
    detail: "Create new & edit own items",
    accentClass: "bg-roma-olive-soft text-[#4A611C] border-roma-olive/30",
  },
  OBSERVER: {
    title: "Read-Only",
    detail: "Inspect & reveal with audit log",
    accentClass: "bg-muted text-muted-foreground border-border",
  },
};

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export default function VaultPage() {
  const { currentUser, spaces, items, activeSpaceId, deleteItem } =
    useVaultPreview();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [inspectedItemId, setInspectedItemId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<VaultItem | null>(null);
  const [pendingDeleteItem, setPendingDeleteItem] = useState<VaultItem | null>(
    null
  );

  const spaceNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const space of spaces) {
      map.set(space.id, space.name);
    }
    return map;
  }, [spaces]);

  const spaceScopedItems = useMemo(() => {
    if (activeSpaceId === "all") return items;
    return items.filter((item) => item.spaceId === activeSpaceId);
  }, [items, activeSpaceId]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    for (const item of spaceScopedItems) {
      set.add(item.category);
    }
    return ["All", ...Array.from(set)];
  }, [spaceScopedItems]);

  const effectiveCategory = availableCategories.includes(selectedCategory)
    ? selectedCategory
    : "All";

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return spaceScopedItems.filter((item) => {
      if (effectiveCategory !== "All" && item.category !== effectiveCategory) {
        return false;
      }
      if (!query) return true;

      const matchesCore =
        item.title.toLowerCase().includes(query) ||
        item.siteTag.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.summary?.toLowerCase().includes(query) ?? false) ||
        item.tags.some((tag) => tag.toLowerCase().includes(query)) ||
        item.createdByName.toLowerCase().includes(query);

      if (matchesCore) return true;

      // Search ONLY non-sensitive values so secrets cannot be probed via search
      return item.fields.some(
        (field) =>
          !field.isSensitive &&
          (field.label.toLowerCase().includes(query) ||
            field.value.toLowerCase().includes(query))
      );
    });
  }, [spaceScopedItems, effectiveCategory, searchQuery]);

  const inspectedItem = useMemo(
    () => items.find((item) => item.id === inspectedItemId) ?? null,
    [items, inspectedItemId]
  );

  const totalEncryptedFields = useMemo(
    () =>
      spaceScopedItems.reduce(
        (sum, item) =>
          sum + item.fields.filter((field) => field.isSensitive).length,
        0
      ),
    [spaceScopedItems]
  );

  const userCanAdd = canAdd(currentUser.role);
  const accessMeta = ROLE_ACCESS_SUMMARY[currentUser.role];
  const activeSpaceName =
    activeSpaceId === "all"
      ? "All Vault Spaces"
      : (spaceNameMap.get(activeSpaceId) ?? "Vault Space");

  function openInspect(item: VaultItem) {
    setInspectedItemId(item.id);
    setDetailOpen(true);
  }

  function openCreate() {
    setEditingItem(null);
    setEditorOpen(true);
  }

  function openEdit(item: VaultItem) {
    setDetailOpen(false);
    setEditingItem(item);
    setEditorOpen(true);
  }

  function confirmDelete(item: VaultItem) {
    deleteItem(item.id);
    if (inspectedItemId === item.id) {
      setDetailOpen(false);
      setInspectedItemId(null);
    }
    setPendingDeleteItem(null);
    toast.success("Record deleted", {
      description: `"${item.title}" removed from memory preview.`,
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 sm:gap-6">
      {/* KPI Strip */}
      <section
        aria-label="Vault Summary Metrics"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <Card className="roma-glass rounded-2xl py-4">
          <CardContent className="flex items-start justify-between gap-2 px-4 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Total Records
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-roma-navy">
                {spaceScopedItems.length}
              </p>
              <p className="mt-0.5 truncate text-[0.6875rem] text-muted-foreground">
                {activeSpaceId === "all"
                  ? "Across all spaces"
                  : `${items.length} total in vault`}
              </p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-secondary text-primary">
              <KeyRound className="size-4" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card className="roma-glass rounded-2xl py-4">
          <CardContent className="flex items-start justify-between gap-2 px-4 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Encrypted Fields
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-roma-navy">
                {totalEncryptedFields}
              </p>
              <p className="mt-0.5 truncate text-[0.6875rem] text-muted-foreground">
                Masked by default
              </p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-roma-olive/25 bg-roma-olive-soft text-roma-olive">
              <Lock className="size-4" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card className="roma-glass rounded-2xl py-4">
          <CardContent className="flex items-start justify-between gap-2 px-4 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Active Spaces
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-roma-navy">
                {spaces.length}
              </p>
              <p className="mt-0.5 truncate text-[0.6875rem] text-muted-foreground">
                IT, Finance &amp; Statutory
              </p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-roma-navy">
              <Layers className="size-4" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card className="roma-glass rounded-2xl py-4">
          <CardContent className="flex items-start justify-between gap-2 px-4 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Role Access
              </p>
              <div className="mt-1.5">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold",
                    accessMeta.accentClass
                  )}
                >
                  {accessMeta.title}
                </span>
              </div>
              <p className="mt-1 truncate text-[0.6875rem] text-muted-foreground">
                {accessMeta.detail}
              </p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-roma-gold/40 bg-roma-gold-soft text-roma-gold">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Filter Toolbar */}
      <section className="roma-glass flex flex-col gap-3 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={`Search in ${activeSpaceName}...`}
              aria-label="Search vault records"
              className="h-11 min-h-11 rounded-lg border-input bg-background/60 pl-10 text-sm md:h-10 md:min-h-10"
            />
          </div>

          {userCanAdd ? (
            <Button
              type="button"
              onClick={openCreate}
              className="h-11 min-h-11 shrink-0 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 md:h-10 md:min-h-10"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Add Record</span>
            </Button>
          ) : (
            <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-muted px-3 text-xs font-medium text-muted-foreground">
              <Lock className="size-3.5" aria-hidden="true" />
              Observer &bull; View-Only
            </span>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {availableCategories.map((category) => {
            const isSelected = effectiveCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "min-h-9 shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <Card className="rounded-2xl border border-dashed border-border bg-card py-12 shadow-none ring-0">
          <CardContent className="flex flex-col items-center gap-3 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <KeyRound className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-roma-navy">
                No matching records found
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Try adjusting your search query or switching category filters.
              </p>
            </div>
            {(searchQuery || effectiveCategory !== "All") && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
                className="min-h-11 md:min-h-9"
              >
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop & Tablet Table (md+) */}
          <div className="roma-glass hidden overflow-hidden rounded-2xl md:block">
            <Table>
              <TableHeader className="bg-white/50">
                <TableRow className="border-border/80 hover:bg-transparent">
                  <TableHead className="px-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Record
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Space &amp; Site
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Category
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Encrypted
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Owner
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Updated
                  </TableHead>
                  <TableHead className="px-5 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => {
                  const isOwner = item.createdById === currentUser.id;
                  const allowMutate = canEditOrDelete(currentUser, item);
                  const sensitiveCount = item.fields.filter(
                    (f) => f.isSensitive
                  ).length;

                  return (
                    <TableRow
                      key={item.id}
                      onClick={() => openInspect(item)}
                      className="cursor-pointer border-border/60 transition-colors hover:bg-white/70"
                    >
                      <TableCell className="max-w-xs px-5 py-3.5 whitespace-normal">
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-roma-navy">
                              {item.title}
                            </span>
                            {item.websiteUrl && (
                              <ExternalLink
                                className="size-3 shrink-0 text-primary/70"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          {item.summary && (
                            <span className="line-clamp-1 text-xs text-muted-foreground">
                              {item.summary}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs font-medium text-foreground">
                            {spaceNameMap.get(item.spaceId) ?? "Vault"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {item.siteTag}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-full border border-primary/15 bg-secondary/70 px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                          {item.category}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full border border-roma-olive/25 bg-roma-olive-soft px-2 py-0.5 font-mono text-xs font-medium text-[#4A611C]">
                          <Lock className="size-3" aria-hidden="true" />
                          {sensitiveCount}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-foreground">
                            {item.createdByName}
                          </span>
                          {isOwner && (
                            <span className="inline-flex items-center rounded-full border border-roma-gold/60 bg-roma-gold-soft px-1.5 py-0.5 text-[0.625rem] font-semibold text-roma-navy">
                              You
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3.5 text-xs text-muted-foreground">
                        {formatShortDate(item.updatedAt)}
                      </TableCell>

                      <TableCell
                        className="px-5 py-3.5 text-right"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => openInspect(item)}
                            className="h-8 gap-1 px-2.5 text-xs text-primary hover:bg-secondary"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            <span>Inspect</span>
                          </Button>
                          {allowMutate && (
                            <>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => openEdit(item)}
                                aria-label={`Edit ${item.title}`}
                                className="text-muted-foreground hover:text-roma-navy"
                              >
                                <Pencil
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => setPendingDeleteItem(item)}
                                aria-label={`Delete ${item.title}`}
                                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Stacked Cards (<md) */}
          <div className="flex flex-col gap-3 md:hidden">
            {filteredItems.map((item) => {
              const isOwner = item.createdById === currentUser.id;
              const allowMutate = canEditOrDelete(currentUser, item);
              const sensitiveCount = item.fields.filter(
                (f) => f.isSensitive
              ).length;

              return (
                <Card
                  key={item.id}
                  className="roma-glass rounded-2xl py-4"
                >
                  <CardContent className="flex flex-col gap-3 px-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-full border border-primary/15 bg-secondary px-2 py-0.5 text-[0.6875rem] font-medium text-secondary-foreground">
                        {item.category}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[0.6875rem] text-muted-foreground">
                        {item.siteTag}
                      </span>
                      <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-roma-olive/25 bg-roma-olive-soft px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-[#4A611C]">
                        <Lock className="size-2.5" aria-hidden="true" />
                        {sensitiveCount}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-base font-semibold leading-snug text-roma-navy">
                        {item.title}
                      </h2>
                      {item.summary && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {item.summary}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-xs text-muted-foreground">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate font-medium text-foreground">
                          {item.createdByName}
                        </span>
                        {isOwner && (
                          <span className="inline-flex shrink-0 items-center rounded-full border border-roma-gold/60 bg-roma-gold-soft px-1.5 py-0.5 text-[0.625rem] font-semibold text-roma-navy">
                            You
                          </span>
                        )}
                      </div>
                      <span>{formatShortDate(item.updatedAt)}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        onClick={() => openInspect(item)}
                        className="h-11 min-h-11 flex-1 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
                      >
                        <Eye className="size-4" aria-hidden="true" />
                        <span>Inspect Record</span>
                      </Button>

                      {allowMutate && (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => openEdit(item)}
                            aria-label={`Edit ${item.title}`}
                            className="size-11 min-h-11 min-w-11 rounded-lg border-border bg-card text-roma-navy"
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            onClick={() => setPendingDeleteItem(item)}
                            aria-label={`Delete ${item.title}`}
                            className="size-11 min-h-11 min-w-11 rounded-lg"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Right Slide-Over Record Inspector */}
      <VaultDetailSheet
        item={inspectedItem}
        open={detailOpen}
        onOpenChange={(nextOpen) => {
          setDetailOpen(nextOpen);
          if (!nextOpen) {
            setInspectedItemId(null);
          }
        }}
        onEdit={openEdit}
        onDelete={(item) => confirmDelete(item)}
      />

      {/* Create / Edit Dynamic Custom Field Record Dialog */}
      <ItemEditorDialog
        open={editorOpen}
        onOpenChange={(nextOpen) => {
          setEditorOpen(nextOpen);
          if (!nextOpen) {
            setEditingItem(null);
          }
        }}
        editingItem={editingItem}
        defaultSpaceId={activeSpaceId}
      />

      {/* Delete Confirmation Dialog for Table/Card Actions */}
      <Dialog
        open={pendingDeleteItem !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPendingDeleteItem(null);
        }}
      >
        <DialogContent className="rounded-2xl border border-border bg-card ring-0 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-semibold text-roma-navy">
              Delete Vault Record?
            </DialogTitle>
            <DialogDescription>
              This will remove{" "}
              <strong className="font-medium text-roma-navy">
                {pendingDeleteItem?.title}
              </strong>{" "}
              from the in-memory UI preview session and log the action in the
              audit trail.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDeleteItem(null)}
              className="min-h-11 md:min-h-9"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (pendingDeleteItem) confirmDelete(pendingDeleteItem);
              }}
              className="min-h-11 md:min-h-9"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <span>Delete Record</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
