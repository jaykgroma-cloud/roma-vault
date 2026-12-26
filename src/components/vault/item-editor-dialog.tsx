"use client";

import { type FormEvent, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  LayoutTemplate,
  Lock,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { cn } from "@/lib/utils";
import type { FieldTemplate, FieldType, VaultItem } from "@/types/vault";

interface EditableFieldRow {
  id: string;
  label: string;
  fieldType: FieldType;
  isSensitive: boolean;
  value: string;
  placeholder?: string;
}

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

const MONO_INPUT_TYPES = new Set<FieldType>([
  "SECRET",
  "CARD_NUMBER",
  "CVV",
  "BANK_ACCOUNT",
]);

function mapTemplateToRows(
  template: FieldTemplate,
  nextRowId: () => string
): EditableFieldRow[] {
  return template.defaultFields.map((field) => ({
    id: nextRowId(),
    label: field.label,
    fieldType: field.fieldType,
    isSensitive:
      field.isSensitive || SENSITIVE_FIELD_TYPES.has(field.fieldType),
    value: "",
    placeholder: field.placeholder,
  }));
}

interface ItemEditorFormProps {
  editingItem: VaultItem | null;
  defaultSpaceId: string;
  onClose: () => void;
}

function ItemEditorForm({
  editingItem,
  defaultSpaceId,
  onClose,
}: ItemEditorFormProps) {
  const { spaces, templates, addItem, updateItem, addTemplate } =
    useVaultPreview();
  const rowCounterRef = useRef(100);

  const nextRowId = () => {
    rowCounterRef.current += 1;
    return `fld-${rowCounterRef.current}`;
  };

  const initialSpace =
    editingItem?.spaceId ??
    (defaultSpaceId !== "all" ? defaultSpaceId : (spaces[0]?.id ?? "space-it"));

  const initialTemplate = editingItem ? undefined : templates[0];

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    initialTemplate?.id ?? ""
  );
  const [spaceId, setSpaceId] = useState<string>(initialSpace);
  const [title, setTitle] = useState<string>(editingItem?.title ?? "");
  const [category, setCategory] = useState<string>(
    editingItem?.category ?? initialTemplate?.category ?? ""
  );
  const [siteTag, setSiteTag] = useState<string>(
    editingItem?.siteTag ?? "HO - Varanasi"
  );
  const [websiteUrl, setWebsiteUrl] = useState<string>(
    editingItem?.websiteUrl ?? ""
  );
  const [tagsInput, setTagsInput] = useState<string>(
    editingItem?.tags.join(", ") ?? ""
  );
  const [summary, setSummary] = useState<string>(editingItem?.summary ?? "");
  const [fields, setFields] = useState<EditableFieldRow[]>(() => {
    if (editingItem) {
      return editingItem.fields.map((field) => ({
        id: field.id,
        label: field.label,
        fieldType: field.fieldType,
        isSensitive: field.isSensitive,
        value: field.value,
      }));
    }
    if (initialTemplate) {
      return initialTemplate.defaultFields.map((field, index) => ({
        id: `fld-init-${index}`,
        label: field.label,
        fieldType: field.fieldType,
        isSensitive:
          field.isSensitive || SENSITIVE_FIELD_TYPES.has(field.fieldType),
        value: "",
        placeholder: field.placeholder,
      }));
    }
    return [
      {
        id: "fld-init-0",
        label: "Identifier / Username",
        fieldType: "TEXT",
        isSensitive: false,
        value: "",
      },
      {
        id: "fld-init-1",
        label: "Protected Value",
        fieldType: "SECRET",
        isSensitive: true,
        value: "",
      },
    ];
  });
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const spaceItems = spaces.map((space) => ({
    value: space.id,
    label: space.name,
  }));

  function handleApplyTemplate(templateId: string) {
    const template = templates.find((tpl) => tpl.id === templateId);
    if (!template) return;
    setSelectedTemplateId(templateId);
    setCategory(template.category);
    setFields(mapTemplateToRows(template, nextRowId));
    setFormError(null);
  }

  function handleAddField() {
    setFields((prev) => [
      ...prev,
      {
        id: nextRowId(),
        label: "",
        fieldType: "TEXT",
        isSensitive: false,
        value: "",
        placeholder: "Enter value",
      },
    ]);
  }

  function handleUpdateField(
    id: string,
    patch: Partial<Omit<EditableFieldRow, "id">>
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

  function handleRemoveField(id: string) {
    setFields((prev) => prev.filter((row) => row.id !== id));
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim();
    const trimmedSiteTag = siteTag.trim();

    if (!trimmedTitle) {
      setFormError("Please enter a record title.");
      return;
    }
    if (!trimmedCategory) {
      setFormError("Please enter a category.");
      return;
    }
    if (!trimmedSiteTag) {
      setFormError("Please enter a site or department tag.");
      return;
    }

    const validFields = fields
      .map((row) => ({ ...row, label: row.label.trim() }))
      .filter((row) => row.label.length > 0);

    if (validFields.length === 0) {
      setFormError("Add at least one custom field with a label.");
      return;
    }

    const parsedTags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const payload = {
      spaceId,
      title: trimmedTitle,
      category: trimmedCategory,
      siteTag: trimmedSiteTag,
      summary: summary.trim() || undefined,
      websiteUrl: websiteUrl.trim() || undefined,
      tags: parsedTags,
      fields: validFields.map((row) => ({
        id: row.id,
        label: row.label,
        fieldType: row.fieldType,
        isSensitive: row.isSensitive,
        value: row.value,
      })),
    };

    if (editingItem) {
      updateItem(editingItem.id, payload);
      toast.success("Record updated", {
        description: `"${trimmedTitle}" has been saved in memory.`,
      });
    } else {
      addItem(payload);
      toast.success("Record created", {
        description: `"${trimmedTitle}" added to the vault.`,
      });
    }

    if (saveAsTemplate) {
      const resolvedTemplateName =
        templateName.trim() || `${trimmedCategory} Custom Template`;
      addTemplate({
        name: resolvedTemplateName,
        category: trimmedCategory,
        description: `Reusable layout saved from "${trimmedTitle}" (${validFields.length} fields).`,
        defaultFields: validFields.map((row) => ({
          label: row.label,
          fieldType: row.fieldType,
          isSensitive: row.isSensitive,
          placeholder: row.placeholder,
        })),
      });
      toast.success("Template saved", {
        description: `"${resolvedTemplateName}" is now available in templates.`,
      });
    }

    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <DialogHeader className="shrink-0 border-b border-border px-5 pt-5 pb-4 pr-12 sm:px-6">
        <DialogTitle className="font-display text-xl font-semibold text-roma-navy">
          {editingItem ? "Edit Vault Record" : "Add Vault Record"}
        </DialogTitle>
        <DialogDescription>
          {editingItem
            ? "Update metadata, reorder fields, or add encrypted custom key-value pairs."
            : "Pick a field template to pre-fill common layouts or build a fully custom record."}
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
        {/* Step 1: Template Selector */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <Label className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              <LayoutTemplate className="size-3.5 text-primary" aria-hidden="true" />
              <span>
                {editingItem
                  ? "Quick-Apply Field Template (Optional)"
                  : "Step 1 — Choose Field Template"}
              </span>
            </Label>
            <span className="text-[0.6875rem] text-muted-foreground">
              {templates.length} templates
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((tpl) => {
              const isSelected = selectedTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleApplyTemplate(tpl.id)}
                  className={cn(
                    "flex min-h-11 flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition-colors",
                    isSelected
                      ? "border-primary bg-secondary/70 text-roma-navy"
                      : "border-border bg-card text-foreground hover:bg-muted/60"
                  )}
                >
                  <span className="text-xs font-semibold leading-snug">
                    {tpl.name}
                  </span>
                  <span className="text-[0.6875rem] text-muted-foreground">
                    {tpl.defaultFields.length} fields
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Core Record Metadata */}
        <section className="space-y-4">
          <p className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            Record Details
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="record-space">Vault Space</Label>
              <Select
                items={spaceItems}
                value={spaceId}
                onValueChange={(value) => {
                  if (typeof value === "string") setSpaceId(value);
                }}
              >
                <SelectTrigger
                  id="record-space"
                  className="h-11 w-full bg-card md:h-10"
                >
                  <SelectValue placeholder="Select space" />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {spaceItems.map((space) => (
                    <SelectItem key={space.value} value={space.value}>
                      {space.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="record-title">Record Title *</Label>
              <Input
                id="record-title"
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g., HDFC Corporate Credit Card"
                className="h-11 bg-card md:h-10"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="record-category">Category *</Label>
              <Input
                id="record-category"
                required
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="e.g., Corporate Credit Card"
                className="h-11 bg-card md:h-10"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="record-site">Site / Department Tag *</Label>
              <Input
                id="record-site"
                required
                value={siteTag}
                onChange={(event) => setSiteTag(event.target.value)}
                placeholder="e.g., HO - Varanasi"
                className="h-11 bg-card md:h-10"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="record-url">Website / Portal URL</Label>
              <Input
                id="record-url"
                type="url"
                value={websiteUrl}
                onChange={(event) => setWebsiteUrl(event.target.value)}
                placeholder="https://portal.example"
                className="h-11 bg-card md:h-10"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="record-tags">Tags (comma-separated)</Label>
              <Input
                id="record-tags"
                value={tagsInput}
                onChange={(event) => setTagsInput(event.target.value)}
                placeholder="e.g., Banking, Escrow, SBI"
                className="h-11 bg-card md:h-10"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="record-summary">Summary / Notes</Label>
              <Textarea
                id="record-summary"
                rows={2}
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                placeholder="Brief operational context or authorization notes..."
                className="min-h-16 bg-card"
              />
            </div>
          </div>
        </section>

        {/* Step 3: Dynamic Custom Field Builder */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                Custom Fields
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
              <span>Add Custom Field</span>
            </Button>
          </div>

          <div className="space-y-3">
            {fields.map((row, index) => {
              const isMultiline =
                row.fieldType === "ADDRESS" ||
                row.fieldType === "MULTILINE_NOTE";
              const useMono =
                row.isSensitive || MONO_INPUT_TYPES.has(row.fieldType);

              return (
                <div
                  key={row.id}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex size-6 items-center justify-center rounded-md bg-card font-mono text-xs font-medium text-muted-foreground ring-1 ring-border">
                        {index + 1}
                      </span>
                      {row.isSensitive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-roma-olive-soft px-2 py-0.5 text-[0.625rem] font-medium text-[#4A611C]">
                          <Lock className="size-2.5" aria-hidden="true" />
                          Masked by default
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
                      <Label htmlFor={`field-label-${row.id}`} className="text-xs">
                        Field Label
                      </Label>
                      <Input
                        id={`field-label-${row.id}`}
                        value={row.label}
                        onChange={(event) =>
                          handleUpdateField(row.id, {
                            label: event.target.value,
                          })
                        }
                        placeholder="e.g., IFSC Code, Billing Address"
                        className="h-10 bg-card text-sm"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 sm:col-span-4">
                      <Label htmlFor={`field-type-${row.id}`} className="text-xs">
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
                          id={`field-type-${row.id}`}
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
                        htmlFor={`field-sensitive-${row.id}`}
                        className="cursor-pointer text-xs font-medium text-roma-navy"
                      >
                        Encrypt
                      </Label>
                      <Switch
                        id={`field-sensitive-${row.id}`}
                        checked={row.isSensitive}
                        onCheckedChange={(checked) =>
                          handleUpdateField(row.id, { isSensitive: checked })
                        }
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 sm:col-span-12">
                      <Label htmlFor={`field-value-${row.id}`} className="text-xs">
                        Value
                      </Label>
                      {isMultiline ? (
                        <Textarea
                          id={`field-value-${row.id}`}
                          rows={2}
                          value={row.value}
                          onChange={(event) =>
                            handleUpdateField(row.id, {
                              value: event.target.value,
                            })
                          }
                          placeholder={row.placeholder ?? "Enter details..."}
                          className={cn(
                            "min-h-16 bg-card text-sm",
                            useMono && "font-mono placeholder:font-sans"
                          )}
                        />
                      ) : (
                        <Input
                          id={`field-value-${row.id}`}
                          type={
                            row.fieldType === "EMAIL"
                              ? "email"
                              : row.fieldType === "PHONE"
                                ? "tel"
                                : row.fieldType === "URL"
                                  ? "url"
                                  : "text"
                          }
                          value={row.value}
                          onChange={(event) =>
                            handleUpdateField(row.id, {
                              value: event.target.value,
                            })
                          }
                          placeholder={row.placeholder ?? "Enter value"}
                          className={cn(
                            "h-10 bg-card text-sm",
                            useMono && "font-mono placeholder:font-sans"
                          )}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Optional: Save Layout as Reusable Template */}
        <section className="rounded-xl border border-border bg-muted/50 p-3.5">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-roma-navy">
            <input
              type="checkbox"
              checked={saveAsTemplate}
              onChange={(event) => setSaveAsTemplate(event.target.checked)}
              className="size-4 rounded border-input accent-primary"
            />
            <span>Save field layout as reusable Template</span>
          </label>
          {saveAsTemplate && (
            <div className="mt-3 flex flex-col gap-1.5 pl-6">
              <Label htmlFor="template-name" className="text-xs">
                Template Name
              </Label>
              <Input
                id="template-name"
                value={templateName}
                onChange={(event) => setTemplateName(event.target.value)}
                placeholder={
                  category.trim()
                    ? `${category.trim()} Custom Template`
                    : "e.g., Vendor Portal Layout"
                }
                className="h-10 bg-card text-sm"
              />
            </div>
          )}
        </section>

        {formError && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {formError}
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
          {editingItem ? "Save Changes" : "Create Record"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export interface ItemEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingItem: VaultItem | null;
  defaultSpaceId?: string;
}

export function ItemEditorDialog({
  open,
  onOpenChange,
  editingItem,
  defaultSpaceId = "space-it",
}: ItemEditorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="flex max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-3xl flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 ring-0 sm:max-w-3xl"
      >
        {open && (
          <ItemEditorForm
            key={editingItem?.id ?? "new-record"}
            editingItem={editingItem}
            defaultSpaceId={defaultSpaceId}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
