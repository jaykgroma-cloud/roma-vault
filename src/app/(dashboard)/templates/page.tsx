"use client";

import { type FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  LayoutTemplate,
  Lock,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  SENSITIVE_FIELD_TYPES,
  useVaultPreview,
} from "@/context/vault-preview-context";
import type { FieldTemplate, FieldType } from "@/types/vault";

const FIELD_TYPE_OPTIONS: ReadonlyArray<{ value: FieldType; label: string }> = [
  { value: "TEXT", label: "Text" },
  { value: "SECRET", label: "Secret / Password" },
  { value: "CARD_NUMBER", label: "Card Number" },
  { value: "CVV", label: "CVV" },
  { value: "BANK_ACCOUNT", label: "Bank Account" },
  { value: "URL", label: "URL" },
  { value: "EMAIL", label: "Email" },
  { value: "PHONE", label: "Phone" },
  { value: "ADDRESS", label: "Address" },
  { value: "MULTILINE_NOTE", label: "Multiline Note" },
  { value: "DATE", label: "Date / Expiry" },
  { value: "CUSTOM", label: "Custom" },
];

interface EditableTemplateField {
  id: string;
  label: string;
  fieldType: FieldType;
  isSensitive: boolean;
  placeholder: string;
}

function TemplateEditorForm({
  editingTemplate,
  onClose,
}: {
  editingTemplate: FieldTemplate | null;
  onClose: () => void;
}) {
  const { addTemplate, updateTemplate } = useVaultPreview();
  const idCounterRef = useRef(100);

  const nextRowId = () => {
    idCounterRef.current += 1;
    return `tfld-${idCounterRef.current}`;
  };

  const [name, setName] = useState(editingTemplate?.name ?? "");
  const [category, setCategory] = useState(editingTemplate?.category ?? "");
  const [description, setDescription] = useState(
    editingTemplate?.description ?? ""
  );
  const [fields, setFields] = useState<EditableTemplateField[]>(() => {
    if (editingTemplate) {
      return editingTemplate.defaultFields.map((field, idx) => ({
        id: `tfld-init-${idx}`,
        label: field.label,
        fieldType: field.fieldType,
        isSensitive: field.isSensitive,
        placeholder: field.placeholder ?? "",
      }));
    }
    return [
      {
        id: "tfld-init-0",
        label: "Identifier / Account Label",
        fieldType: "TEXT",
        isSensitive: false,
        placeholder: "e.g., Vendor ID or username",
      },
      {
        id: "tfld-init-1",
        label: "Protected Secret",
        fieldType: "SECRET",
        isSensitive: true,
        placeholder: "Masked credential value",
      },
    ];
  });
  const [error, setError] = useState<string | null>(null);

  function handleAddField() {
    setFields((prev) => [
      ...prev,
      {
        id: nextRowId(),
        label: "",
        fieldType: "TEXT",
        isSensitive: false,
        placeholder: "",
      },
    ]);
  }

  function handleUpdateField(
    id: string,
    patch: Partial<Omit<EditableTemplateField, "id">>
  ) {
    setFields((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const nextRow = { ...row, ...patch };
        if (
          patch.fieldType !== undefined &&
          SENSITIVE_FIELD_TYPES.has(patch.fieldType)
        ) {
          nextRow.isSensitive = true;
        }
        return nextRow;
      })
    );
  }

  function handleMoveField(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= fields.length) return;
    setFields((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, moved);
      return copy;
    });
  }

  function handleRemoveField(id: string) {
    setFields((prev) => prev.filter((row) => row.id !== id));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedCategory = category.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName || !trimmedCategory) {
      setError("Please enter a template name and category.");
      return;
    }

    const validFields = fields
      .map((field) => ({
        label: field.label.trim(),
        fieldType: field.fieldType,
        isSensitive: field.isSensitive,
        placeholder: field.placeholder.trim() || undefined,
      }))
      .filter((field) => field.label.length > 0);

    if (validFields.length === 0) {
      setError("Add at least one field with a label.");
      return;
    }

    if (editingTemplate) {
      updateTemplate({
        id: editingTemplate.id,
        name: trimmedName,
        category: trimmedCategory,
        description:
          trimmedDescription ||
          `Reusable blueprint with ${validFields.length} fields.`,
        defaultFields: validFields,
      });
      toast.success("Template updated", {
        description: `"${trimmedName}" blueprint saved in memory.`,
      });
    } else {
      addTemplate({
        name: trimmedName,
        category: trimmedCategory,
        description:
          trimmedDescription ||
          `Reusable blueprint with ${validFields.length} fields.`,
        defaultFields: validFields,
      });
      toast.success("Template created", {
        description: `"${trimmedName}" is ready to use in Vault.`,
      });
    }

    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <DialogHeader className="shrink-0 border-b border-border px-5 pt-5 pb-4 pr-12 sm:px-6">
        <DialogTitle className="font-display text-xl font-semibold text-roma-navy">
          {editingTemplate ? "Edit Template Blueprint" : "New Field Template"}
        </DialogTitle>
        <DialogDescription>
          Define reusable field layouts for bank mandates, corporate cards,
          network devices, or statutory records.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tpl-name">Template Name *</Label>
            <Input
              id="tpl-name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g., Vendor Bank Mandate"
              className="h-11 bg-card md:h-10"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tpl-category">Category *</Label>
            <Input
              id="tpl-category"
              required
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g., Accounts & Banking"
              className="h-11 bg-card md:h-10"
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="tpl-desc">Description</Label>
            <Textarea
              id="tpl-desc"
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe when IT, Accounts, or Operations staff should use this blueprint..."
              className="min-h-16 bg-card"
            />
          </div>
        </div>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                Blueprint Fields
              </p>
              <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-muted-foreground">
                {fields.length}
              </span>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleAddField}
              className="min-h-11 border-primary/25 bg-secondary/60 text-primary hover:bg-secondary md:min-h-9"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Add Field</span>
            </Button>
          </div>

          <div className="space-y-3">
            {fields.map((row, index) => (
              <div
                key={row.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-background/70 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex size-6 items-center justify-center rounded-md bg-card font-mono text-xs font-medium text-muted-foreground ring-1 ring-border">
                      {index + 1}
                    </span>
                    {row.isSensitive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-roma-olive-soft px-2 py-0.5 text-[0.625rem] font-medium text-[#4A611C]">
                        <Lock className="size-2.5" aria-hidden="true" />
                        Encrypted
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={index === 0}
                      onClick={() => handleMoveField(index, -1)}
                      aria-label={`Move field ${index + 1} up`}
                      className="size-9 md:size-8"
                    >
                      <ArrowUp className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={index === fields.length - 1}
                      onClick={() => handleMoveField(index, 1)}
                      aria-label={`Move field ${index + 1} down`}
                      className="size-9 md:size-8"
                    >
                      <ArrowDown className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveField(row.id)}
                      aria-label={`Remove field ${index + 1}`}
                      className="size-9 text-destructive hover:bg-destructive/10 hover:text-destructive md:size-8"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="flex flex-col gap-1.5 sm:col-span-5">
                    <Label
                      htmlFor={`tpl-fld-label-${row.id}`}
                      className="text-xs"
                    >
                      Label
                    </Label>
                    <Input
                      id={`tpl-fld-label-${row.id}`}
                      value={row.label}
                      onChange={(event) =>
                        handleUpdateField(row.id, { label: event.target.value })
                      }
                      placeholder="e.g., IFSC Code"
                      className="h-10 bg-card text-sm"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 sm:col-span-4">
                    <Label
                      htmlFor={`tpl-fld-type-${row.id}`}
                      className="text-xs"
                    >
                      Field Type
                    </Label>
                    <Select
                      items={FIELD_TYPE_OPTIONS}
                      value={row.fieldType}
                      onValueChange={(value) => {
                        if (typeof value === "string") {
                          handleUpdateField(row.id, {
                            fieldType: value as FieldType,
                          });
                        }
                      }}
                    >
                      <SelectTrigger
                        id={`tpl-fld-type-${row.id}`}
                        className="h-10 w-full bg-card text-sm"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        {FIELD_TYPE_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 sm:col-span-3 sm:mt-5 sm:h-10 sm:py-0">
                    <Label
                      htmlFor={`tpl-fld-sec-${row.id}`}
                      className="cursor-pointer text-xs font-medium text-roma-navy"
                    >
                      Encrypt
                    </Label>
                    <Switch
                      id={`tpl-fld-sec-${row.id}`}
                      checked={row.isSensitive}
                      onCheckedChange={(checked) =>
                        handleUpdateField(row.id, { isSensitive: checked })
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 sm:col-span-12">
                    <Label
                      htmlFor={`tpl-fld-ph-${row.id}`}
                      className="text-xs"
                    >
                      Placeholder Hint (Optional)
                    </Label>
                    <Input
                      id={`tpl-fld-ph-${row.id}`}
                      value={row.placeholder}
                      onChange={(event) =>
                        handleUpdateField(row.id, {
                          placeholder: event.target.value,
                        })
                      }
                      placeholder="Helpful input guidance shown when adding a record"
                      className="h-10 bg-card text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {error}
          </p>
        )}
      </div>

      <DialogFooter className="shrink-0 border-t border-border bg-card px-5 py-4 sm:px-6">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="min-h-11 md:min-h-10"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="min-h-11 bg-primary text-primary-foreground hover:bg-primary/90 md:min-h-10"
        >
          {editingTemplate ? "Save Blueprint" : "Create Template"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function TemplatesPage() {
  const router = useRouter();
  const { currentUser, templates, deleteTemplate } = useVaultPreview();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<FieldTemplate | null>(
    null
  );
  const [pendingDelete, setPendingDelete] = useState<FieldTemplate | null>(
    null
  );

  const canCreateTemplate = currentUser.role !== "OBSERVER";
  const canEditBlueprints =
    currentUser.role === "ADMIN" || currentUser.role === "SUPERVISOR";

  function openCreate() {
    setEditingTemplate(null);
    setEditorOpen(true);
  }

  function openEdit(template: FieldTemplate) {
    setEditingTemplate(template);
    setEditorOpen(true);
  }

  function handleUseInVault(template: FieldTemplate) {
    toast.success(`Selected "${template.name}"`, {
      description:
        "Click Add Record in Vault to pre-fill this blueprint's fields.",
    });
    router.push("/vault");
  }

  function confirmDelete(template: FieldTemplate) {
    deleteTemplate(template.id);
    setPendingDelete(null);
    toast.success("Template removed", {
      description: `"${template.name}" deleted from memory preview.`,
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 sm:gap-6">
      {/* Header Toolbar */}
      <section className="roma-glass flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-secondary text-primary">
            <LayoutTemplate className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl font-semibold text-roma-navy">
              Custom Value-Set Templates
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Standardized credential blueprints for Accounts, IT
              Infrastructure, and Corporate Operations.
            </p>
          </div>
        </div>

        {canCreateTemplate ? (
          <Button
            type="button"
            onClick={openCreate}
            className="h-11 min-h-11 shrink-0 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 md:h-10 md:min-h-10"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>New Template</span>
          </Button>
        ) : (
          <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-muted px-3 text-xs font-medium text-muted-foreground">
            <Lock className="size-3.5" aria-hidden="true" />
            Observer &bull; View-Only
          </span>
        )}
      </section>

      {/* Template Grid */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((template) => {
          const encryptedCount = template.defaultFields.filter(
            (field) => field.isSensitive
          ).length;

          return (
            <Card
              key={template.id}
              className="roma-glass flex h-full flex-col rounded-2xl py-5"
            >
              <CardContent className="flex flex-1 flex-col gap-4 px-5">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-primary/15 bg-secondary/80 px-2.5 py-0.5 text-[0.6875rem] font-medium text-secondary-foreground">
                      {template.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-muted-foreground">
                        {template.defaultFields.length} fields
                      </span>
                      {encryptedCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-roma-olive/25 bg-roma-olive-soft px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-[#4A611C]">
                          <Lock className="size-2.5" aria-hidden="true" />
                          {encryptedCount}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display text-base font-semibold text-roma-navy">
                      {template.name}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {template.description}
                    </p>
                  </div>
                </div>

                {/* Field Preview List */}
                <div className="flex flex-col gap-1.5 rounded-xl border border-border/70 bg-white/55 p-3">
                  {template.defaultFields.map((field, index) => (
                    <div
                      key={`${template.id}-${field.label}-${index}`}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="flex min-w-0 items-center gap-1.5 font-medium text-roma-navy">
                        {field.isSensitive ? (
                          <Lock
                            className="size-3 shrink-0 text-roma-olive"
                            aria-hidden="true"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full bg-primary/45"
                          />
                        )}
                        <span className="truncate">{field.label}</span>
                      </span>
                      <span className="shrink-0 rounded bg-muted/80 px-1.5 py-0.5 font-mono text-[0.625rem] text-muted-foreground uppercase">
                        {field.fieldType}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer Actions */}
                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border/70 pt-3.5">
                  <Button
                    type="button"
                    onClick={() => handleUseInVault(template)}
                    className="h-11 min-h-11 flex-1 rounded-lg bg-primary text-xs font-medium text-primary-foreground hover:bg-primary/90 md:h-9 md:min-h-9"
                  >
                    <span>Use in Vault</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Button>

                  {canEditBlueprints && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => openEdit(template)}
                        className="h-11 min-h-11 border-border bg-white/85 px-3 text-xs text-roma-navy hover:bg-muted md:h-9 md:min-h-9"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        <span>Edit Blueprint</span>
                      </Button>

                      {templates.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setPendingDelete(template)}
                          aria-label={`Delete ${template.name}`}
                          className="size-11 text-muted-foreground hover:bg-destructive/10 hover:text-destructive md:size-9"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* New / Edit Template Dialog */}
      <Dialog
        open={editorOpen}
        onOpenChange={(nextOpen) => {
          setEditorOpen(nextOpen);
          if (!nextOpen) setEditingTemplate(null);
        }}
      >
        <DialogContent className="flex max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-3xl flex-col gap-0 overflow-hidden rounded-2xl border border-border p-0 ring-0 sm:max-w-3xl">
          {editorOpen && (
            <TemplateEditorForm
              key={editingTemplate?.id ?? "new-template"}
              editingTemplate={editingTemplate}
              onClose={() => {
                setEditorOpen(false);
                setEditingTemplate(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Template Confirmation Dialog */}
      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPendingDelete(null);
        }}
      >
        <DialogContent className="rounded-2xl border border-border ring-0 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-semibold text-roma-navy">
              Delete Template Blueprint?
            </DialogTitle>
            <DialogDescription>
              This removes{" "}
              <strong className="font-medium text-roma-navy">
                {pendingDelete?.name}
              </strong>{" "}
              from reusable templates. Existing vault records are unaffected.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDelete(null)}
              className="min-h-11 md:min-h-9"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (pendingDelete) confirmDelete(pendingDelete);
              }}
              className="min-h-11 md:min-h-9"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <span>Delete Template</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
