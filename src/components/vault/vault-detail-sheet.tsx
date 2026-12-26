"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  Pencil,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  buildMaskedPreview,
  canEditOrDelete,
  useVaultPreview,
} from "@/context/vault-preview-context";
import { cn } from "@/lib/utils";
import type { VaultField, VaultItem } from "@/types/vault";

const REVEAL_SECONDS = 15;

const FIELD_TYPE_LABELS: Record<VaultField["fieldType"], string> = {
  TEXT: "Text",
  SECRET: "Secret",
  CARD_NUMBER: "Card Number",
  CVV: "CVV",
  BANK_ACCOUNT: "Bank Account",
  URL: "URL",
  EMAIL: "Email",
  PHONE: "Phone",
  ADDRESS: "Address",
  MULTILINE_NOTE: "Notes",
  DATE: "Date",
  CUSTOM: "Custom",
};

const MONO_FIELD_TYPES = new Set<VaultField["fieldType"]>([
  "SECRET",
  "CARD_NUMBER",
  "CVV",
  "BANK_ACCOUNT",
  "DATE",
]);

function formatUpdatedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function getSafeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

interface VaultDetailBodyProps {
  item: VaultItem;
  onEdit: (item: VaultItem) => void;
  onDelete: (item: VaultItem) => void;
}

function VaultDetailBody({ item, onEdit, onDelete }: VaultDetailBodyProps) {
  const { currentUser, spaces, logFieldEvent } = useVaultPreview();
  const [revealedSeconds, setRevealedSeconds] = useState<
    Record<string, number>
  >({});
  const [copiedFieldId, setCopiedFieldId] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const hasActiveReveals = Object.keys(revealedSeconds).length > 0;

  useEffect(() => {
    if (!hasActiveReveals) return;

    const timer = setInterval(() => {
      setRevealedSeconds((prev) => {
        const next: Record<string, number> = {};
        let changed = false;
        for (const [fieldId, secondsLeft] of Object.entries(prev)) {
          if (secondsLeft > 1) {
            next[fieldId] = secondsLeft - 1;
            changed = true;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [hasActiveReveals]);

  useEffect(() => {
    if (!copiedFieldId) return;
    const timeout = setTimeout(() => setCopiedFieldId(null), 1500);
    return () => clearTimeout(timeout);
  }, [copiedFieldId]);

  const toggleReveal = useCallback(
    (field: VaultField) => {
      const isRevealed = (revealedSeconds[field.id] ?? 0) > 0;
      if (isRevealed) {
        setRevealedSeconds((prev) => {
          const next = { ...prev };
          delete next[field.id];
          return next;
        });
        return;
      }

      setRevealedSeconds((prev) => ({
        ...prev,
        [field.id]: REVEAL_SECONDS,
      }));
      logFieldEvent("FIELD_REVEALED", item.title, field.label);
    },
    [revealedSeconds, logFieldEvent, item.title]
  );

  const handleCopy = useCallback(
    async (field: VaultField) => {
      if (!field.value) return;
      try {
        await navigator.clipboard.writeText(field.value);
      } catch {
        // Ignore clipboard API denial in restricted preview contexts
      }
      setCopiedFieldId(field.id);
      logFieldEvent("FIELD_COPIED", item.title, field.label);
      toast.success(
        field.isSensitive
          ? "Copied — clears from view shortly"
          : `Copied ${field.label}`
      );
    },
    [logFieldEvent, item.title]
  );

  const spaceName =
    spaces.find((space) => space.id === item.spaceId)?.name ?? "Vault Space";
  const allowMutate = canEditOrDelete(currentUser, item);
  const safeWebsiteUrl = getSafeExternalUrl(item.websiteUrl);
  const sensitiveCount = item.fields.filter((f) => f.isSensitive).length;

  return (
    <>
      <SheetHeader className="gap-3 border-b border-border bg-card px-5 pt-5 pb-4 pr-14 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-primary/20 bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
            {item.category}
          </span>
          <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {item.siteTag}
          </span>
          {sensitiveCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-roma-olive/25 bg-roma-olive-soft px-2 py-0.5 text-xs font-medium text-[#4A611C]">
              <Lock className="size-3" aria-hidden="true" />
              {sensitiveCount} Protected
            </span>
          )}
        </div>

        <SheetTitle className="font-display text-xl font-semibold leading-snug text-roma-navy">
          {item.title}
        </SheetTitle>

        {item.summary && (
          <SheetDescription className="text-sm leading-relaxed text-muted-foreground">
            {item.summary}
          </SheetDescription>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>
            Space:{" "}
            <strong className="font-medium text-roma-navy">{spaceName}</strong>
          </span>
          <span aria-hidden="true">&bull;</span>
          <span>
            Owner:{" "}
            <strong className="font-medium text-roma-navy">
              {item.createdById === currentUser.id
                ? `${item.createdByName} (You)`
                : item.createdByName}
            </strong>
          </span>
          <span aria-hidden="true">&bull;</span>
          <span>Updated {formatUpdatedDate(item.updatedAt)}</span>
        </div>

        {safeWebsiteUrl && (
          <a
            href={safeWebsiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-lg border border-primary/20 bg-secondary/70 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-secondary"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            <span>Open Portal Link</span>
          </a>
        )}
      </SheetHeader>

      {/* Scrollable Field List */}
      <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-3">
          {item.fields.map((field) => {
            const secondsLeft = revealedSeconds[field.id] ?? 0;
            const isRevealed = secondsLeft > 0;
            const isCopied = copiedFieldId === field.id;
            const safeFieldUrl =
              field.fieldType === "URL"
                ? getSafeExternalUrl(field.value)
                : null;
            const maskedValue =
              field.maskedPreview ||
              buildMaskedPreview(field.value, field.fieldType);
            const useMono =
              field.isSensitive || MONO_FIELD_TYPES.has(field.fieldType);
            const progressPct = Math.round(
              (secondsLeft / REVEAL_SECONDS) * 100
            );

            return (
              <div
                key={field.id}
                className={cn(
                  "rounded-xl border bg-background/60 p-3.5 transition-colors",
                  isRevealed
                    ? "border-roma-gold/70 bg-roma-gold-soft/35"
                    : "border-border"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-roma-navy">
                      {field.label}
                    </span>
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[0.625rem] font-medium tracking-wide text-muted-foreground uppercase">
                      {FIELD_TYPE_LABELS[field.fieldType]}
                    </span>
                    {field.isSensitive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-roma-olive-soft px-1.5 py-0.5 text-[0.625rem] font-medium text-[#4A611C]">
                        <ShieldCheck className="size-2.5" aria-hidden="true" />
                        Encrypted
                      </span>
                    )}
                  </div>

                  {isRevealed && (
                    <span className="font-mono text-[0.6875rem] font-medium text-roma-navy">
                      Re-masks in {secondsLeft}s
                    </span>
                  )}
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    {field.isSensitive ? (
                      <p
                        className={cn(
                          "break-all font-mono text-sm leading-relaxed",
                          isRevealed
                            ? "font-medium text-roma-navy select-text"
                            : "tracking-widest text-muted-foreground select-none"
                        )}
                      >
                        {isRevealed ? field.value || "—" : maskedValue}
                      </p>
                    ) : safeFieldUrl ? (
                      <a
                        href={safeFieldUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1.5 break-all text-sm font-medium text-primary hover:underline"
                      >
                        <span>{field.value}</span>
                        <ExternalLink
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <p
                        className={cn(
                          "whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground",
                          useMono && "font-mono"
                        )}
                      >
                        {field.value || "—"}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {field.isSensitive && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => toggleReveal(field)}
                        aria-label={
                          isRevealed
                            ? `Hide ${field.label}`
                            : `Reveal ${field.label}`
                        }
                        className="size-11 rounded-lg border-border bg-card text-roma-navy hover:bg-muted md:size-9"
                      >
                        {isRevealed ? (
                          <EyeOff className="size-4" aria-hidden="true" />
                        ) : (
                          <Eye className="size-4" aria-hidden="true" />
                        )}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={!field.value}
                      onClick={() => void handleCopy(field)}
                      aria-label={`Copy ${field.label}`}
                      className="size-11 rounded-lg border-border bg-card text-roma-navy hover:bg-muted md:size-9"
                    >
                      {isCopied ? (
                        <Check
                          className="size-4 text-roma-olive"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="size-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </div>

                {isRevealed && (
                  <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-roma-gold transition-[width] duration-1000 ease-linear"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {item.tags.length > 0 && (
          <>
            <Separator className="my-5" />
            <div className="flex flex-wrap items-center gap-1.5">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full border border-border bg-card px-2.5 py-0.5 text-xs text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Footer Actions / RBAC Lock Notice */}
      <div className="border-t border-border bg-card px-5 py-4 sm:px-6">
        {allowMutate ? (
          confirmingDelete ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-medium text-destructive">
                Delete &ldquo;{item.title}&rdquo; from this preview vault?
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setConfirmingDelete(false)}
                  className="min-h-11 flex-1 sm:flex-none md:min-h-9"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => onDelete(item)}
                  className="min-h-11 flex-1 sm:flex-none md:min-h-9"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  <span>Confirm Delete</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => onEdit(item)}
                className="min-h-11 flex-1 border-border bg-card text-roma-navy hover:bg-muted md:min-h-10"
              >
                <Pencil className="size-4" aria-hidden="true" />
                <span>Edit Record</span>
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmingDelete(true)}
                className="min-h-11 md:min-h-10"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                <span>Delete</span>
              </Button>
            </div>
          )
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/70 px-3.5 py-2.5 text-xs text-muted-foreground">
            <Lock className="size-3.5 shrink-0" aria-hidden="true" />
            <span>
              {currentUser.role === "OPERATOR"
                ? `Created by ${item.createdByName} • View-only for Operator role`
                : "Read-only inspection • Observer role"}
            </span>
          </div>
        )}
      </div>
    </>
  );
}

export interface VaultDetailSheetProps {
  item: VaultItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (item: VaultItem) => void;
  onDelete: (item: VaultItem) => void;
}

export function VaultDetailSheet({
  item,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: VaultDetailSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton
        className="flex h-dvh w-full max-w-full flex-col gap-0 border-l border-border bg-card p-0 sm:max-w-xl"
      >
        {open && item ? (
          <VaultDetailBody
            key={item.id}
            item={item}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ) : (
          <SheetHeader className="sr-only">
            <SheetTitle>Record Details</SheetTitle>
          </SheetHeader>
        )}
      </SheetContent>
    </Sheet>
  );
}
