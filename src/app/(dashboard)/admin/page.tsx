"use client";

import { type FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Download,
  Eye,
  Lock,
  Plus,
  ScrollText,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { RolePermissionMatrix } from "@/components/admin/role-permission-matrix";
import { RoleBadge } from "@/components/brand/roma-brand";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  canAccessAdmin,
  useVaultPreview,
} from "@/context/vault-preview-context";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/vault";

const ROLE_SELECT_ITEMS: ReadonlyArray<{ value: UserRole; label: string }> = [
  { value: "ADMIN", label: "Admin" },
  { value: "SUPERVISOR", label: "Supervisor" },
  { value: "OPERATOR", label: "Operator" },
  { value: "OBSERVER", label: "Observer" },
];

type ActionFilter =
  | "ALL"
  | "REVEALS_COPIES"
  | "CREATES_EDITS"
  | "DELETIONS"
  | "AUTH_ROLES";

const ACTION_FILTER_ITEMS: ReadonlyArray<{
  value: ActionFilter;
  label: string;
}> = [
  { value: "ALL", label: "All Actions" },
  { value: "REVEALS_COPIES", label: "Reveals & Copies" },
  { value: "CREATES_EDITS", label: "Creates & Edits" },
  { value: "DELETIONS", label: "Deletions" },
  { value: "AUTH_ROLES", label: "Auth & Roles" },
];

const ROLE_FILTER_ITEMS: ReadonlyArray<{
  value: "ALL" | UserRole;
  label: string;
}> = [
  { value: "ALL", label: "All Roles" },
  { value: "ADMIN", label: "Admin" },
  { value: "SUPERVISOR", label: "Supervisor" },
  { value: "OPERATOR", label: "Operator" },
  { value: "OBSERVER", label: "Observer" },
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDateTime(iso: string): string {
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

function getActionCategory(action: string): ActionFilter {
  if (action === "FIELD_REVEALED" || action === "FIELD_COPIED") {
    return "REVEALS_COPIES";
  }
  if (action.includes("DELETED")) {
    return "DELETIONS";
  }
  if (
    action.includes("LOGIN") ||
    action.includes("ROLE") ||
    action.includes("USER_STATUS") ||
    action.includes("USER_CREATED")
  ) {
    return "AUTH_ROLES";
  }
  return "CREATES_EDITS";
}

function getActionBadgeClass(action: string): string {
  if (action.includes("DELETED") || action.includes("FAILED")) {
    return "border-destructive/30 bg-destructive/10 text-destructive";
  }
  if (
    action === "FIELD_REVEALED" ||
    action === "FIELD_COPIED" ||
    action.includes("ROLE") ||
    action.includes("STATUS")
  ) {
    return "border-roma-gold/60 bg-roma-gold-soft text-roma-navy";
  }
  return "border-roma-olive/30 bg-roma-olive-soft text-[#4A611C]";
}

function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

function AddUserForm({ onClose }: { onClose: () => void }) {
  const { spaces, users, addUser } = useVaultPreview();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState<UserRole>("OPERATOR");
  const [assignedSpaceIds, setAssignedSpaceIds] = useState<string[]>(() =>
    spaces.map((space) => space.id)
  );
  const [error, setError] = useState<string | null>(null);

  function toggleSpace(spaceId: string) {
    setAssignedSpaceIds((prev) =>
      prev.includes(spaceId)
        ? prev.filter((id) => id !== spaceId)
        : [...prev, spaceId]
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedDesignation = designation.trim();
    const trimmedDepartment = department.trim();

    if (
      !trimmedName ||
      !trimmedEmail ||
      !trimmedDesignation ||
      !trimmedDepartment
    ) {
      setError("Please fill in all required profile fields.");
      return;
    }

    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      setError("A profile with this corporate email already exists.");
      return;
    }

    if (assignedSpaceIds.length === 0) {
      setError("Assign at least one vault space to this profile.");
      return;
    }

    addUser({
      fullName: trimmedName,
      email: trimmedEmail,
      designation: trimmedDesignation,
      department: trimmedDepartment,
      role,
      assignedSpaceIds,
    });

    toast.success("Profile created", {
      description: `${trimmedName} added as ${role} (in-memory preview).`,
    });
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle className="font-display text-xl font-semibold text-roma-navy">
          Add Corporate Profile
        </DialogTitle>
        <DialogDescription>
          Provision a new user profile, assign their RBAC role, and scope vault
          space access.
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-user-name">Full Name *</Label>
          <Input
            id="new-user-name"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="e.g., Siddharth Pandey"
            className="h-11 bg-card md:h-10"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-user-email">Corporate Email *</Label>
          <Input
            id="new-user-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@romabuilders.in"
            className="h-11 bg-card md:h-10"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-user-designation">Designation *</Label>
          <Input
            id="new-user-designation"
            required
            value={designation}
            onChange={(event) => setDesignation(event.target.value)}
            placeholder="e.g., Senior Accountant"
            className="h-11 bg-card md:h-10"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-user-department">Department *</Label>
          <Input
            id="new-user-department"
            required
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            placeholder="e.g., Finance & Accounts"
            className="h-11 bg-card md:h-10"
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="new-user-role">Role Assignment</Label>
          <Select
            items={ROLE_SELECT_ITEMS}
            value={role}
            onValueChange={(value) => {
              if (typeof value === "string") setRole(value as UserRole);
            }}
          >
            <SelectTrigger
              id="new-user-role"
              className="h-11 w-full bg-card md:h-10"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {ROLE_SELECT_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label>Assigned Vault Spaces *</Label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {spaces.map((space) => {
              const checked = assignedSpaceIds.includes(space.id);
              return (
                <label
                  key={space.id}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                    checked
                      ? "border-primary/40 bg-secondary/70 text-roma-navy"
                      : "border-border bg-card text-muted-foreground hover:bg-muted/60"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSpace(space.id)}
                    className="size-4 shrink-0 rounded accent-primary"
                  />
                  <span className="truncate">{space.name}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {error}
        </p>
      )}

      <DialogFooter>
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
          <Plus className="size-4" aria-hidden="true" />
          <span>Create Profile</span>
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function AdminPage() {
  const {
    currentUser,
    users,
    assignedSpaceIdsByUser,
    spaces,
    auditLogs,
    updateUserRole,
    toggleUserActive,
  } = useVaultPreview();

  const [userSearch, setUserSearch] = useState("");
  const [addUserOpen, setAddUserOpen] = useState(false);

  const [auditSearch, setAuditSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<ActionFilter>("ALL");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    if (!query) return users;
    return users.filter(
      (user) =>
        user.fullName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.department.toLowerCase().includes(query) ||
        user.designation.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query)
    );
  }, [users, userSearch]);

  const filteredLogs = useMemo(() => {
    const query = auditSearch.trim().toLowerCase();
    return auditLogs.filter((entry) => {
      if (actionFilter !== "ALL" && getActionCategory(entry.action) !== actionFilter) {
        return false;
      }
      if (roleFilter !== "ALL" && entry.actorRole !== roleFilter) {
        return false;
      }
      if (!query) return true;
      return (
        entry.actorName.toLowerCase().includes(query) ||
        entry.targetName.toLowerCase().includes(query) ||
        entry.action.toLowerCase().includes(query) ||
        entry.ipAddress.toLowerCase().includes(query) ||
        entry.device.toLowerCase().includes(query)
      );
    });
  }, [auditLogs, auditSearch, actionFilter, roleFilter]);

  const activeProfileCount = useMemo(
    () => users.filter((user) => user.isActive).length,
    [users]
  );

  const revealLogCount = useMemo(
    () =>
      auditLogs.filter((entry) => entry.action === "FIELD_REVEALED").length,
    [auditLogs]
  );

  if (!canAccessAdmin(currentUser.role)) {
    return (
      <div className="mx-auto flex min-h-[60dvh] w-full max-w-lg items-center justify-center">
        <Card className="roma-glass w-full rounded-2xl py-8 text-center">
          <CardContent className="flex flex-col items-center gap-4 px-6 sm:px-8">
            <div className="flex size-14 items-center justify-center rounded-2xl border border-roma-gold/50 bg-roma-gold-soft text-roma-gold">
              <Lock className="size-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-xl font-semibold text-roma-navy">
                Restricted — IT Admin Authorization Required
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                User role administration, permission matrices, and audit trail
                exports are restricted to the IT Admin role.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border bg-white/70 px-3 py-1.5 text-xs text-muted-foreground">
              <span>Current preview role:</span>
              <RoleBadge role={currentUser.role} />
            </div>
            <Link
              href="/vault"
              className={cn(
                buttonVariants({ variant: "default" }),
                "mt-1 h-11 min-h-11 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              )}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Return to Vault</span>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  function handleRoleChange(userId: string, fullName: string, role: UserRole) {
    updateUserRole(userId, role);
    toast.success("Role updated", {
      description: `${fullName} is now assigned ${role}.`,
    });
  }

  function handleToggleActive(
    userId: string,
    fullName: string,
    currentlyActive: boolean
  ) {
    toggleUserActive(userId);
    toast.success(
      currentlyActive ? "Profile suspended" : "Profile reactivated",
      { description: `${fullName} status updated in memory preview.` }
    );
  }

  function handleExportCsv() {
    if (filteredLogs.length === 0) {
      toast.info("No audit rows to export");
      return;
    }

    const header = [
      "Timestamp",
      "Actor",
      "Role",
      "Action",
      "Target",
      "IP Address",
      "Device",
    ];
    const rows = filteredLogs.map((entry) =>
      [
        entry.timestamp,
        entry.actorName,
        entry.actorRole,
        entry.action,
        entry.targetName,
        entry.ipAddress,
        entry.device,
      ]
        .map(csvCell)
        .join(",")
    );

    const csvContent = [header.map(csvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `roma-vault-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    toast.success("Audit trail exported", {
      description: `${filteredLogs.length} entries saved to CSV.`,
    });
  }

  const spaceNameMap = new Map(spaces.map((space) => [space.id, space.name]));

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 sm:gap-6">
      {/* KPI Strip */}
      <section
        aria-label="Administration Metrics"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <Card className="roma-glass rounded-2xl py-4">
          <CardContent className="flex items-start justify-between gap-2 px-4 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Active Profiles
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-roma-navy">
                {activeProfileCount}
              </p>
              <p className="mt-0.5 truncate text-[0.6875rem] text-muted-foreground">
                {users.length} total accounts
              </p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-secondary text-primary">
              <Users className="size-4" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card className="roma-glass rounded-2xl py-4">
          <CardContent className="flex items-start justify-between gap-2 px-4 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Total Logged Events
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-roma-navy">
                {auditLogs.length}
              </p>
              <p className="mt-0.5 truncate text-[0.6875rem] text-muted-foreground">
                Live in-memory feed
              </p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-roma-navy">
              <Activity className="size-4" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card className="roma-glass rounded-2xl py-4">
          <CardContent className="flex items-start justify-between gap-2 px-4 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Sensitive Reveals
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-roma-navy">
                {revealLogCount}
              </p>
              <p className="mt-0.5 truncate text-[0.6875rem] text-muted-foreground">
                Audited secret unmasks
              </p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-roma-gold/50 bg-roma-gold-soft text-roma-gold">
              <Eye className="size-4" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>

        <Card className="roma-glass rounded-2xl py-4">
          <CardContent className="flex items-start justify-between gap-2 px-4 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Security Mode
              </p>
              <div className="mt-1.5 flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full bg-roma-olive"
                />
                <span className="truncate font-display text-sm font-semibold text-[#4A611C]">
                  Zero-Cache &bull; AES-256
                </span>
              </div>
              <p className="mt-1 truncate text-[0.6875rem] text-muted-foreground">
                No browser storage writes
              </p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-roma-olive/25 bg-roma-olive-soft text-roma-olive">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Executive Admin Tabs */}
      <Tabs defaultValue="profiles" className="gap-4 sm:gap-5">
        <TabsList className="roma-glass flex w-full justify-start gap-1 overflow-x-auto rounded-xl p-1 group-data-horizontal/tabs:h-auto sm:w-fit">
          <TabsTrigger
            value="profiles"
            className="min-h-10 shrink-0 rounded-lg px-3.5 text-xs font-medium data-active:bg-primary data-active:text-primary-foreground sm:text-sm"
          >
            <Users className="size-4" aria-hidden="true" />
            <span>Profiles &amp; Access</span>
          </TabsTrigger>
          <TabsTrigger
            value="roles"
            className="min-h-10 shrink-0 rounded-lg px-3.5 text-xs font-medium data-active:bg-primary data-active:text-primary-foreground sm:text-sm"
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            <span>Roles &amp; Permissions</span>
          </TabsTrigger>
          <TabsTrigger
            value="audit"
            className="min-h-10 shrink-0 rounded-lg px-3.5 text-xs font-medium data-active:bg-primary data-active:text-primary-foreground sm:text-sm"
          >
            <ScrollText className="size-4" aria-hidden="true" />
            <span>Activity Audit Trail</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Profiles & Access */}
        <TabsContent value="profiles" className="flex flex-col gap-4">
          <div className="roma-glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="relative flex-1 sm:max-w-md">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={userSearch}
                onChange={(event) => setUserSearch(event.target.value)}
                placeholder="Search by name, email, department, or role..."
                aria-label="Search corporate profiles"
                className="h-11 min-h-11 rounded-lg bg-white/80 pl-10 text-sm md:h-10 md:min-h-10"
              />
            </div>

            <Button
              type="button"
              onClick={() => setAddUserOpen(true)}
              className="h-11 min-h-11 shrink-0 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 md:h-10 md:min-h-10"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Add Profile</span>
            </Button>
          </div>

          {/* Desktop & Tablet Table */}
          <div className="roma-glass hidden overflow-hidden rounded-2xl md:block">
            <Table>
              <TableHeader className="bg-white/50">
                <TableRow className="border-border/80 hover:bg-transparent">
                  <TableHead className="px-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    User Profile
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Department
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Spaces
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Role
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Status
                  </TableHead>
                  <TableHead className="px-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Last Login
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => {
                  const isSelf = user.id === currentUser.id;
                  const spaceCount =
                    (assignedSpaceIdsByUser[user.id] ?? []).length;

                  return (
                    <TableRow
                      key={user.id}
                      className="border-border/60 transition-colors hover:bg-white/70"
                    >
                      <TableCell className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar
                            size="lg"
                            className="border border-border/80"
                          >
                            {user.avatarUrl && (
                              <AvatarImage
                                src={user.avatarUrl}
                                alt={user.fullName}
                              />
                            )}
                            <AvatarFallback className="bg-secondary font-display text-xs font-semibold text-secondary-foreground">
                              {getInitials(user.fullName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate font-medium text-roma-navy">
                                {user.fullName}
                              </span>
                              {isSelf && (
                                <span className="inline-flex items-center rounded-full border border-roma-gold/60 bg-roma-gold-soft px-1.5 py-0.5 text-[0.625rem] font-semibold text-roma-navy">
                                  You
                                </span>
                              )}
                            </div>
                            <span className="block truncate font-mono text-xs text-muted-foreground">
                              {user.email}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs font-medium text-foreground">
                            {user.designation}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {user.department}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-full border border-border bg-white/75 px-2.5 py-0.5 text-xs font-medium text-foreground">
                          {spaceCount === spaces.length
                            ? "All Spaces"
                            : `${spaceCount} Spaces`}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <Select
                          items={ROLE_SELECT_ITEMS}
                          value={user.role}
                          onValueChange={(value) => {
                            if (typeof value === "string") {
                              handleRoleChange(
                                user.id,
                                user.fullName,
                                value as UserRole
                              );
                            }
                          }}
                        >
                          <SelectTrigger
                            aria-label={`Change role for ${user.fullName}`}
                            className="h-9 w-36 bg-white/85 text-xs"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent alignItemWithTrigger={false}>
                            {ROLE_SELECT_ITEMS.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={user.isActive}
                            disabled={isSelf}
                            onCheckedChange={() =>
                              handleToggleActive(
                                user.id,
                                user.fullName,
                                user.isActive
                              )
                            }
                            aria-label={`Toggle status for ${user.fullName}`}
                          />
                          <span
                            className={cn(
                              "text-xs font-medium",
                              user.isActive
                                ? "text-[#4A611C]"
                                : "text-destructive"
                            )}
                          >
                            {user.isActive ? "Active" : "Suspended"}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="px-5 py-3.5 font-mono text-xs text-muted-foreground">
                        {formatDateTime(user.lastLoginAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Stacked Profile Cards (<md) */}
          <div className="flex flex-col gap-3 md:hidden">
            {filteredUsers.map((user) => {
              const isSelf = user.id === currentUser.id;
              const spaceNames = (assignedSpaceIdsByUser[user.id] ?? [])
                .map((id) => spaceNameMap.get(id))
                .filter(Boolean);

              return (
                <Card key={user.id} className="roma-glass rounded-2xl py-4">
                  <CardContent className="flex flex-col gap-3 px-4">
                    <div className="flex items-center gap-3">
                      <Avatar size="lg" className="border border-border/80">
                        {user.avatarUrl && (
                          <AvatarImage
                            src={user.avatarUrl}
                            alt={user.fullName}
                          />
                        )}
                        <AvatarFallback className="bg-secondary font-display text-xs font-semibold text-secondary-foreground">
                          {getInitials(user.fullName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate font-display text-sm font-semibold text-roma-navy">
                            {user.fullName}
                          </span>
                          {isSelf && (
                            <span className="inline-flex items-center rounded-full border border-roma-gold/60 bg-roma-gold-soft px-1.5 py-0.5 text-[0.625rem] font-semibold text-roma-navy">
                              You
                            </span>
                          )}
                        </div>
                        <p className="truncate font-mono text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {user.designation}
                      </span>{" "}
                      &bull; {user.department}
                    </div>

                    {spaceNames.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {spaceNames.map((name) => (
                          <span
                            key={name}
                            className="inline-flex items-center rounded-full border border-border bg-white/70 px-2 py-0.5 text-[0.6875rem] text-muted-foreground"
                          >
                            {name}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 border-t border-border/70 pt-3 sm:grid-cols-2">
                      <div className="flex flex-col gap-1">
                        <Label className="text-[0.6875rem] text-muted-foreground">
                          Role
                        </Label>
                        <Select
                          items={ROLE_SELECT_ITEMS}
                          value={user.role}
                          onValueChange={(value) => {
                            if (typeof value === "string") {
                              handleRoleChange(
                                user.id,
                                user.fullName,
                                value as UserRole
                              );
                            }
                          }}
                        >
                          <SelectTrigger className="h-11 w-full bg-white/85 text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent alignItemWithTrigger={false}>
                            {ROLE_SELECT_ITEMS.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex min-h-11 items-center justify-between rounded-lg border border-border bg-white/70 px-3">
                        <span
                          className={cn(
                            "text-xs font-medium",
                            user.isActive
                              ? "text-[#4A611C]"
                              : "text-destructive"
                          )}
                        >
                          {user.isActive ? "Active" : "Suspended"}
                        </span>
                        <Switch
                          checked={user.isActive}
                          disabled={isSelf}
                          onCheckedChange={() =>
                            handleToggleActive(
                              user.id,
                              user.fullName,
                              user.isActive
                            )
                          }
                          aria-label={`Toggle status for ${user.fullName}`}
                        />
                      </div>
                    </div>

                    <p className="font-mono text-[0.6875rem] text-muted-foreground">
                      Last login: {formatDateTime(user.lastLoginAt)}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Tab 2: Roles & Permissions */}
        <TabsContent value="roles" className="flex flex-col gap-4">
          <div className="roma-glass flex items-start gap-3 rounded-2xl p-4 sm:p-5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-secondary text-primary">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-0.5">
              <h2 className="font-display text-sm font-semibold text-roma-navy">
                Dual-Layer Authorization Enforcement
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground">
                These RBAC policies are enforced both in the client UI controls
                and in server-side API authorization guards in production so
                unauthorized mutations are blocked regardless of client state.
              </p>
            </div>
          </div>

          <RolePermissionMatrix />
        </TabsContent>

        {/* Tab 3: Activity Audit Trail */}
        <TabsContent value="audit" className="flex flex-col gap-4">
          <div className="roma-glass flex flex-col gap-3 rounded-2xl p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="search"
                  value={auditSearch}
                  onChange={(event) => setAuditSearch(event.target.value)}
                  placeholder="Search user, record, IP, or device..."
                  aria-label="Search audit trail"
                  className="h-11 min-h-11 rounded-lg bg-white/80 pl-10 text-sm md:h-10 md:min-h-10"
                />
              </div>

              <div className="md:col-span-3">
                <Select
                  items={ACTION_FILTER_ITEMS}
                  value={actionFilter}
                  onValueChange={(value) => {
                    if (typeof value === "string") {
                      setActionFilter(value as ActionFilter);
                    }
                  }}
                >
                  <SelectTrigger className="h-11 w-full bg-white/85 text-sm md:h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    {ACTION_FILTER_ITEMS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-2">
                <Select
                  items={ROLE_FILTER_ITEMS}
                  value={roleFilter}
                  onValueChange={(value) => {
                    if (typeof value === "string") {
                      setRoleFilter(value as "ALL" | UserRole);
                    }
                  }}
                >
                  <SelectTrigger className="h-11 w-full bg-white/85 text-sm md:h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    {ROLE_FILTER_ITEMS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleExportCsv}
                  className="h-11 min-h-11 w-full border-primary/25 bg-white/85 text-primary hover:bg-secondary md:h-10 md:min-h-10"
                >
                  <Download className="size-4" aria-hidden="true" />
                  <span>Export CSV</span>
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Showing <strong className="text-roma-navy">{filteredLogs.length}</strong>{" "}
                of {auditLogs.length} logged events
              </span>
              {(auditSearch ||
                actionFilter !== "ALL" ||
                roleFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setAuditSearch("");
                    setActionFilter("ALL");
                    setRoleFilter("ALL");
                  }}
                  className="font-medium text-primary hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Desktop Audit Table */}
          <div className="roma-glass hidden overflow-hidden rounded-2xl md:block">
            <Table>
              <TableHeader className="bg-white/50">
                <TableRow className="border-border/80 hover:bg-transparent">
                  <TableHead className="px-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Actor
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Action
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Target Record / Field
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    IP &amp; Device
                  </TableHead>
                  <TableHead className="px-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Timestamp
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((entry) => (
                  <TableRow
                    key={entry.id}
                    className="border-border/60 transition-colors hover:bg-white/70"
                  >
                    <TableCell className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar size="default" className="border border-border/80">
                          {entry.actorAvatar && (
                            <AvatarImage
                              src={entry.actorAvatar}
                              alt={entry.actorName}
                            />
                          )}
                          <AvatarFallback className="bg-secondary font-display text-[0.6875rem] font-semibold text-secondary-foreground">
                            {getInitials(entry.actorName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs font-medium text-roma-navy">
                            {entry.actorName}
                          </span>
                          <RoleBadge
                            role={entry.actorRole}
                            className="px-1.5 py-0 text-[0.625rem]"
                          />
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[0.6875rem] font-medium whitespace-nowrap",
                          getActionBadgeClass(entry.action)
                        )}
                      >
                        {entry.action}
                      </span>
                    </TableCell>

                    <TableCell className="max-w-xs px-4 py-3.5 text-xs text-foreground whitespace-normal">
                      {entry.targetName}
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <div className="flex flex-col gap-0.5 font-mono text-[0.6875rem] text-muted-foreground">
                        <span className="text-foreground">{entry.ipAddress}</span>
                        <span>{entry.device}</span>
                      </div>
                    </TableCell>

                    <TableCell className="px-5 py-3.5 font-mono text-xs text-muted-foreground">
                      {formatDateTime(entry.timestamp)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Stacked Audit Timeline Cards (<md) */}
          <div className="flex flex-col gap-3 md:hidden">
            {filteredLogs.map((entry) => (
              <Card key={entry.id} className="roma-glass rounded-2xl py-3.5">
                <CardContent className="flex flex-col gap-2.5 border-l-2 border-primary/40 px-4 pl-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[0.625rem] font-medium",
                        getActionBadgeClass(entry.action)
                      )}
                    >
                      {entry.action}
                    </span>
                    <span className="font-mono text-[0.6875rem] text-muted-foreground">
                      {formatDateTime(entry.timestamp)}
                    </span>
                  </div>

                  <p className="text-sm font-medium leading-snug text-roma-navy">
                    {entry.targetName}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2">
                    <div className="flex items-center gap-2">
                      <Avatar size="sm" className="border border-border/80">
                        {entry.actorAvatar && (
                          <AvatarImage
                            src={entry.actorAvatar}
                            alt={entry.actorName}
                          />
                        )}
                        <AvatarFallback className="bg-secondary text-[0.625rem] font-semibold text-secondary-foreground">
                          {getInitials(entry.actorName)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-medium text-foreground">
                        {entry.actorName}
                      </span>
                    </div>
                    <RoleBadge
                      role={entry.actorRole}
                      className="px-2 py-0 text-[0.625rem]"
                    />
                  </div>

                  <p className="font-mono text-[0.6875rem] text-muted-foreground">
                    {entry.ipAddress} &bull; {entry.device}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Profile Dialog */}
      <Dialog open={addUserOpen} onOpenChange={setAddUserOpen}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-2xl border border-border ring-0 sm:max-w-xl">
          {addUserOpen && (
            <AddUserForm onClose={() => setAddUserOpen(false)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
