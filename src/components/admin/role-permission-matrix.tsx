"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { RoleBadge } from "@/components/brand/roma-brand";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/vault";

type PermissionTone = "allowed" | "partial" | "blocked" | "strict-blocked";

interface PermissionValue {
  label: string;
  tone: PermissionTone;
}

interface PermissionRow {
  id: string;
  capability: string;
  description: string;
  values: Record<UserRole, PermissionValue>;
}

const ROLES: ReadonlyArray<{ role: UserRole; summary: string }> = [
  { role: "ADMIN", summary: "Unrestricted control over vault, users & logs" },
  {
    role: "SUPERVISOR",
    summary: "Department manager with full record access in assigned spaces",
  },
  {
    role: "OPERATOR",
    summary: "Creates records and manages only items they created",
  },
  {
    role: "OBSERVER",
    summary: "Executive read-only oversight with audited secret reveals",
  },
];

const PERMISSION_ROWS: ReadonlyArray<PermissionRow> = [
  {
    id: "view-spaces",
    capability: "View Assigned Space Records",
    description: "Browse credentials and metadata inside authorized spaces.",
    values: {
      ADMIN: { label: "All Spaces", tone: "allowed" },
      SUPERVISOR: { label: "Assigned Spaces", tone: "allowed" },
      OPERATOR: { label: "Assigned Spaces", tone: "allowed" },
      OBSERVER: { label: "Assigned Spaces", tone: "allowed" },
    },
  },
  {
    id: "reveal-copy",
    capability: "Reveal & Copy Encrypted Secrets",
    description: "Temporary 15-second unmask and clipboard copy with logging.",
    values: {
      ADMIN: { label: "Yes + Audited", tone: "allowed" },
      SUPERVISOR: { label: "Yes + Audited", tone: "allowed" },
      OPERATOR: { label: "Yes + Audited", tone: "allowed" },
      OBSERVER: { label: "Read-Only Reveal + Audited", tone: "partial" },
    },
  },
  {
    id: "add-records",
    capability: "Add New Records & Custom Fields",
    description: "Create new credentials using templates or custom key-value pairs.",
    values: {
      ADMIN: { label: "Yes", tone: "allowed" },
      SUPERVISOR: { label: "Yes", tone: "allowed" },
      OPERATOR: { label: "Yes", tone: "allowed" },
      OBSERVER: { label: "No", tone: "blocked" },
    },
  },
  {
    id: "edit-own",
    capability: "Edit / Delete Own Records",
    description: "Modify or remove vault items originally created by the user.",
    values: {
      ADMIN: { label: "Yes", tone: "allowed" },
      SUPERVISOR: { label: "Yes", tone: "allowed" },
      OPERATOR: { label: "Own Only", tone: "partial" },
      OBSERVER: { label: "No", tone: "blocked" },
    },
  },
  {
    id: "edit-others",
    capability: "Edit / Delete Other Profiles' Records",
    description: "Modify or delete records created by another team member.",
    values: {
      ADMIN: { label: "Yes", tone: "allowed" },
      SUPERVISOR: { label: "Yes", tone: "allowed" },
      OPERATOR: { label: "Strictly Blocked", tone: "strict-blocked" },
      OBSERVER: { label: "No", tone: "blocked" },
    },
  },
  {
    id: "manage-templates",
    capability: "Manage Reusable Templates",
    description: "Create, edit, or delete reusable custom value-set blueprints.",
    values: {
      ADMIN: { label: "Full", tone: "allowed" },
      SUPERVISOR: { label: "Create / Edit", tone: "allowed" },
      OPERATOR: { label: "Create Own", tone: "partial" },
      OBSERVER: { label: "View Only", tone: "partial" },
    },
  },
  {
    id: "admin-panel",
    capability: "Admin Panel, User Roles & Audit Trail",
    description: "Manage profiles, role assignments, suspensions, and audit exports.",
    values: {
      ADMIN: { label: "Full Control", tone: "allowed" },
      SUPERVISOR: { label: "No", tone: "blocked" },
      OPERATOR: { label: "No", tone: "blocked" },
      OBSERVER: { label: "No", tone: "blocked" },
    },
  },
];

function PermissionCell({ value }: { value: PermissionValue }) {
  if (value.tone === "allowed") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A611C]">
        <CheckCircle2
          className="size-3.5 shrink-0 text-roma-olive"
          aria-hidden="true"
        />
        <span>{value.label}</span>
      </span>
    );
  }

  if (value.tone === "partial") {
    const isReadOnly = value.label.toLowerCase().includes("only") &&
      !value.label.toLowerCase().includes("own");
    const Icon = isReadOnly ? Eye : ShieldAlert;
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-roma-gold/60 bg-roma-gold-soft px-2 py-0.5 text-[0.6875rem] font-medium text-roma-navy">
        <Icon className="size-3 shrink-0 text-roma-gold" aria-hidden="true" />
        <span>{value.label}</span>
      </span>
    );
  }

  if (value.tone === "strict-blocked") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/25 bg-destructive/10 px-2 py-0.5 text-[0.6875rem] font-medium text-destructive">
        <Lock className="size-3 shrink-0" aria-hidden="true" />
        <span>{value.label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <Lock className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
      <span>{value.label}</span>
    </span>
  );
}

export function RolePermissionMatrix() {
  const [expandedRole, setExpandedRole] = useState<UserRole | null>("ADMIN");

  return (
    <>
      {/* Desktop & Tablet Matrix Table (md+) */}
      <div className="roma-glass hidden overflow-hidden rounded-2xl md:block">
        <Table>
          <TableHeader className="bg-white/50">
            <TableRow className="border-border/80 hover:bg-transparent">
              <TableHead className="min-w-[240px] px-5 py-3.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Capability
              </TableHead>
              {ROLES.map(({ role }) => (
                <TableHead key={role} className="px-4 py-3.5">
                  <RoleBadge role={role} />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {PERMISSION_ROWS.map((row) => (
              <TableRow
                key={row.id}
                className="border-border/60 transition-colors hover:bg-white/70"
              >
                <TableCell className="max-w-xs px-5 py-3.5 whitespace-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-roma-navy">
                      {row.capability}
                    </span>
                    <span className="text-xs leading-relaxed text-muted-foreground">
                      {row.description}
                    </span>
                  </div>
                </TableCell>
                {ROLES.map(({ role }) => (
                  <TableCell key={role} className="px-4 py-3.5 align-middle">
                    <PermissionCell value={row.values[role]} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Expandable Role Summary Cards (<md) */}
      <div className="flex flex-col gap-3 md:hidden">
        {ROLES.map(({ role, summary }) => {
          const isOpen = expandedRole === role;
          return (
            <div key={role} className="roma-glass overflow-hidden rounded-2xl">
              <button
                type="button"
                onClick={() =>
                  setExpandedRole((current) =>
                    current === role ? null : role
                  )
                }
                aria-expanded={isOpen}
                className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/60"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <RoleBadge role={role} />
                  <span className="text-xs text-muted-foreground">
                    {summary}
                  </span>
                </div>
                {isOpen ? (
                  <ChevronUp
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                ) : (
                  <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                )}
              </button>

              {isOpen && (
                <div className="flex flex-col gap-2.5 border-t border-border/70 px-4 py-3.5">
                  {PERMISSION_ROWS.map((row) => (
                    <div
                      key={row.id}
                      className={cn(
                        "flex flex-col gap-1.5 rounded-xl border border-border/70 bg-white/60 p-3"
                      )}
                    >
                      <span className="text-xs font-semibold text-roma-navy">
                        {row.capability}
                      </span>
                      <PermissionCell value={row.values[role]} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
