"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  Check,
  ChevronDown,
  FolderLock,
  KeyRound,
  Landmark,
  Layers,
  LayoutTemplate,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Server,
  Settings2,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { RoleBadge, RomaLogo } from "@/components/brand/roma-brand";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  canAccessAdmin,
  useVaultPreview,
} from "@/context/vault-preview-context";
import { cn } from "@/lib/utils";
import type { UserRole, VaultSpace } from "@/types/vault";

const ROLE_OPTIONS: ReadonlyArray<{
  role: UserRole;
  label: string;
  hint: string;
}> = [
  { role: "ADMIN", label: "Admin", hint: "Full vault + Admin panel" },
  { role: "SUPERVISOR", label: "Supervisor", hint: "Manage all records" },
  { role: "OPERATOR", label: "Operator", hint: "Edit own records only" },
  { role: "OBSERVER", label: "Observer", hint: "Read-only inspection" },
];

const ROUTE_TITLES: Record<string, string> = {
  "/vault": "Vault Workspace",
  "/templates": "Custom Templates",
  "/admin": "Admin Panel",
  "/profile": "My Profile",
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getSpaceIcon(iconName: string) {
  switch (iconName) {
    case "Server":
      return Server;
    case "Landmark":
      return Landmark;
    case "Building2":
      return Building2;
    default:
      return FolderLock;
  }
}

function RomaTowerMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <path
        d="M8.5 35.8V18.5L20.5 12.8V33.6L8.5 35.8Z"
        fill="var(--roma-olive)"
      />
      <line
        x1="12.5"
        y1="20.2"
        x2="12.5"
        y2="34.2"
        stroke="#FFFFFF"
        strokeOpacity="0.32"
        strokeWidth="1.2"
      />
      <line
        x1="16.5"
        y1="18.1"
        x2="16.5"
        y2="33.4"
        stroke="#FFFFFF"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />
      <path
        d="M23.2 33.4V7.2L39.5 14.4V35.8L23.2 33.4Z"
        fill="var(--primary)"
      />
      <path
        d="M23.2 7.2L39.5 14.4"
        stroke="var(--roma-gold)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1="27.5"
        y1="12.6"
        x2="27.5"
        y2="33.2"
        stroke="#FFFFFF"
        strokeOpacity="0.24"
        strokeWidth="1.2"
      />
      <line
        x1="31.5"
        y1="14.4"
        x2="31.5"
        y2="33.8"
        stroke="#FFFFFF"
        strokeOpacity="0.24"
        strokeWidth="1.2"
      />
      <line
        x1="35.5"
        y1="16.2"
        x2="35.5"
        y2="34.4"
        stroke="#FFFFFF"
        strokeOpacity="0.24"
        strokeWidth="1.2"
      />
      <path
        d="M4.5 39.6C15.5 34.2 32.5 34.2 43.5 39.6"
        stroke="var(--primary)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M11 42.6C18.8 39.3 29.2 39.3 37 42.6"
        stroke="var(--roma-olive)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
    </svg>
  );
}

function SidebarContent({
  spaces,
  totalCount,
  activeSpaceId,
  pathname,
  showAdmin,
  role,
  collapsed = false,
  onToggleCollapse,
  onSelectSpace,
  onNavigate,
}: {
  spaces: VaultSpace[];
  totalCount: number;
  activeSpaceId: string;
  pathname: string;
  showAdmin: boolean;
  role: UserRole;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onSelectSpace: (spaceId: string) => void;
  onNavigate?: () => void;
}) {
  const navItems = [
    { href: "/vault", label: "Vault", icon: KeyRound },
    { href: "/templates", label: "Custom Templates", icon: LayoutTemplate },
    ...(showAdmin
      ? [{ href: "/admin", label: "Admin Panel", icon: Settings2 }]
      : []),
    { href: "/profile", label: "My Profile", icon: UserCircle2 },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* 1. Pinned Top Brand Row */}
      <div
        className={cn(
          "shrink-0 border-b border-border/80",
          collapsed
            ? "flex flex-col items-center gap-2.5 px-2 py-4"
            : "flex flex-col gap-2.5 px-4 pt-5 pb-4"
        )}
      >
        {collapsed ? (
          <>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    href="/vault"
                    onClick={onNavigate}
                    aria-label="Roma Vault home"
                    className="flex size-10 items-center justify-center rounded-xl transition-colors hover:bg-muted/70"
                  >
                    <RomaTowerMark />
                  </Link>
                }
              />
              <TooltipContent side="right">Roma Vault</TooltipContent>
            </Tooltip>

            {onToggleCollapse && (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      onClick={onToggleCollapse}
                      aria-label="Expand sidebar"
                      className="flex size-8 items-center justify-center rounded-lg border border-border/80 bg-white/80 text-muted-foreground transition-colors hover:bg-muted hover:text-roma-navy focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <PanelLeftOpen className="size-4" aria-hidden="true" />
                    </button>
                  }
                />
                <TooltipContent side="right">Expand sidebar</TooltipContent>
              </Tooltip>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <RomaLogo compact />
              {onToggleCollapse && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        onClick={onToggleCollapse}
                        aria-label="Collapse sidebar"
                        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-roma-navy focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <PanelLeftClose className="size-4" aria-hidden="true" />
                      </button>
                    }
                  />
                  <TooltipContent side="right">Collapse sidebar</TooltipContent>
                </Tooltip>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2 py-0.5 font-display text-[0.625rem] font-bold tracking-[0.14em] uppercase",
                  role === "ADMIN"
                    ? "border-roma-gold bg-roma-gold-soft/80 text-roma-navy"
                    : "border-border bg-muted text-muted-foreground"
                )}
              >
                {role === "ADMIN" ? "IT ADMIN" : "VAULT PORTAL"}
              </span>
              <span className="text-[0.625rem] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                SINCE 1989
              </span>
            </div>
          </>
        )}
      </div>

      {/* 2. Scrollable Middle Navigation */}
      <div className="flex-1 space-y-5 overflow-x-hidden overflow-y-auto px-3 py-3">
        <nav className="flex flex-col gap-1" aria-label="Primary Navigation">
          {!collapsed && (
            <p className="px-2.5 pb-1 text-[0.6875rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Navigation
            </p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/vault" && pathname.startsWith(item.href));

            if (collapsed) {
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger
                    render={
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-label={item.label}
                        className={cn(
                          "mx-auto flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                          isActive
                            ? "bg-secondary text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Icon className="size-4 shrink-0" aria-hidden="true" />
                      </Link>
                    }
                  />
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex min-h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <Separator className={cn(collapsed && "mx-auto w-8")} />

        <div className="flex flex-col gap-1">
          {!collapsed && (
            <p className="px-2.5 pb-1 text-[0.6875rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Vault Spaces
            </p>
          )}

          {collapsed ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSpace("all");
                      onNavigate?.();
                    }}
                    aria-label={`All Spaces (${totalCount})`}
                    className={cn(
                      "mx-auto flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                      pathname === "/vault" && activeSpaceId === "all"
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Layers className="size-4 shrink-0" aria-hidden="true" />
                  </button>
                }
              />
              <TooltipContent side="right">
                All Spaces ({totalCount})
              </TooltipContent>
            </Tooltip>
          ) : (
            <button
              type="button"
              onClick={() => {
                onSelectSpace("all");
                onNavigate?.();
              }}
              className={cn(
                "flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm font-medium transition-colors",
                pathname === "/vault" && activeSpaceId === "all"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Layers className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">All Spaces</span>
              </span>
              <span
                className={cn(
                  "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[0.6875rem] font-medium",
                  pathname === "/vault" && activeSpaceId === "all"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {totalCount}
              </span>
            </button>
          )}

          {spaces.map((space) => {
            const SpaceIcon = getSpaceIcon(space.icon);
            const isSelected =
              pathname === "/vault" && activeSpaceId === space.id;

            if (collapsed) {
              return (
                <Tooltip key={space.id}>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSpace(space.id);
                          onNavigate?.();
                        }}
                        aria-label={`${space.name} (${space.itemCount})`}
                        className={cn(
                          "mx-auto flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                          isSelected
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <SpaceIcon
                          className="size-4 shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    }
                  />
                  <TooltipContent side="right">
                    {space.name} ({space.itemCount})
                  </TooltipContent>
                </Tooltip>
              );
            }

            return (
              <button
                key={space.id}
                type="button"
                onClick={() => {
                  onSelectSpace(space.id);
                  onNavigate?.();
                }}
                className={cn(
                  "flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm font-medium transition-colors",
                  isSelected
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <SpaceIcon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{space.name}</span>
                </span>
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[0.6875rem] font-medium",
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {space.itemCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Pinned Bottom Security Footer */}
      <div className="shrink-0 border-t border-border/60 p-3">
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  aria-label="Zero-Cache Session • AES-256"
                  className="mx-auto flex size-10 items-center justify-center rounded-xl border border-roma-olive/30 bg-roma-olive-soft text-roma-olive transition-colors hover:bg-roma-olive-soft/80"
                >
                  <ShieldCheck className="size-4" aria-hidden="true" />
                </button>
              }
            />
            <TooltipContent side="right">
              Zero-Cache Session &bull; AES-256
            </TooltipContent>
          </Tooltip>
        ) : (
          <div className="rounded-xl border border-roma-olive/25 bg-roma-olive-soft/75 p-3">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full bg-roma-olive"
              />
              <span className="text-xs font-semibold text-[#4A611C]">
                Zero-Cache Session &bull; AES-256
              </span>
            </div>
            <p className="mt-1 text-[0.6875rem] leading-relaxed text-[#4A611C]/80">
              Memory-only preview state. Secrets stay masked until revealed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currentUser,
    spaces,
    items,
    activeSpaceId,
    setActiveSpaceId,
    switchRole,
  } = useVaultPreview();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const showAdmin = canAccessAdmin(currentUser.role);
  const pageTitle = ROUTE_TITLES[pathname] ?? "Roma Vault";
  const activeSpace =
    activeSpaceId === "all"
      ? null
      : spaces.find((space) => space.id === activeSpaceId) ?? null;

  function handleSelectSpace(spaceId: string) {
    setActiveSpaceId(spaceId);
    if (pathname !== "/vault") {
      router.push("/vault");
    }
  }

  function handleRoleSwitch(role: UserRole) {
    if (role === currentUser.role) return;
    switchRole(role);
    const meta = ROLE_OPTIONS.find((option) => option.role === role);
    toast.success(`Switched preview to ${meta?.label ?? role}`, {
      description: meta?.hint,
    });
    if (role !== "ADMIN" && pathname === "/admin") {
      router.push("/vault");
    }
  }

  function handleSignOut() {
    toast.info("Signed out of Roma Vault preview");
    router.push("/login");
  }

  const roleDropdown = (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Switch preview role"
        className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring md:gap-2 md:px-3"
      >
        <span className="hidden text-muted-foreground sm:inline">
          Preview Role
        </span>
        <RoleBadge
          role={currentUser.role}
          className="border-transparent bg-transparent px-0 py-0"
        />
        <span className="hidden rounded-full border border-roma-gold/50 bg-roma-gold-soft px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-wide text-roma-navy uppercase sm:inline-flex">
          UI Preview
        </span>
        <ChevronDown
          className="size-3.5 text-muted-foreground"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between">
            <span>Preview Role</span>
            <span className="rounded bg-roma-gold-soft px-1.5 py-0.5 text-[0.625rem] font-semibold text-roma-navy uppercase">
              UI Preview
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {ROLE_OPTIONS.map((option) => {
            const isSelected = currentUser.role === option.role;
            return (
              <DropdownMenuItem
                key={option.role}
                onClick={() => handleRoleSwitch(option.role)}
                className="flex cursor-pointer items-center justify-between gap-2 py-2"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <RoleBadge role={option.role} />
                  <span className="pl-1 text-[0.6875rem] text-muted-foreground">
                    {option.hint}
                  </span>
                </div>
                {isSelected && (
                  <Check
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                )}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const profileDropdown = (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open profile menu"
        className="flex min-h-10 min-w-10 shrink-0 items-center gap-2.5 rounded-full p-0.5 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring md:pr-2"
      >
        <Avatar size="default" className="size-8 border border-border">
          {currentUser.avatarUrl && (
            <AvatarImage
              src={currentUser.avatarUrl}
              alt={currentUser.fullName}
            />
          )}
          <AvatarFallback className="bg-secondary font-display text-xs font-semibold text-secondary-foreground">
            {getInitials(currentUser.fullName)}
          </AvatarFallback>
        </Avatar>
        <div className="hidden min-w-0 flex-col items-start text-left lg:flex">
          <span className="max-w-32 truncate text-xs font-semibold leading-tight text-roma-navy">
            {currentUser.fullName}
          </span>
          <span className="max-w-32 truncate text-[0.6875rem] leading-tight text-muted-foreground">
            {currentUser.designation}
          </span>
        </div>
        <ChevronDown
          className="hidden size-3.5 text-muted-foreground lg:block"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <div className="flex flex-col gap-2 px-2.5 py-2">
            <div className="flex items-center gap-2.5">
              <Avatar size="lg" className="border border-border">
                {currentUser.avatarUrl && (
                  <AvatarImage
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName}
                  />
                )}
                <AvatarFallback className="bg-secondary font-display text-sm font-semibold text-secondary-foreground">
                  {getInitials(currentUser.fullName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-roma-navy">
                  {currentUser.fullName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {currentUser.designation}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <RoleBadge role={currentUser.role} />
              <span className="truncate font-mono text-[0.6875rem] text-muted-foreground">
                {currentUser.email.split("@")[0]}
              </span>
            </div>
          </div>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push("/profile")}
          className="cursor-pointer"
        >
          <UserCircle2 className="size-4" aria-hidden="true" />
          <span>My Profile</span>
        </DropdownMenuItem>
        {showAdmin && (
          <DropdownMenuItem
            onClick={() => router.push("/admin")}
            className="cursor-pointer"
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            <span>Admin Panel</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={handleSignOut}
          className="cursor-pointer"
        >
          <LogOut className="size-4" aria-hidden="true" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="relative isolate flex min-h-dvh w-full overflow-x-clip bg-transparent">
      {/* Low-Opacity Architectural Office Backdrop */}
      <div
        aria-hidden="true"
        className="roma-office-backdrop fixed inset-0 -z-10 pointer-events-none"
      />

      {/* Unified Sticky Collapsible Sidebar (md+) */}
      <aside
        className={cn(
          "roma-glass-chrome sticky top-0 z-30 hidden h-dvh shrink-0 flex-col border-r transition-[width] duration-200 ease-out md:flex",
          isSidebarCollapsed ? "w-[76px]" : "w-64"
        )}
      >
        <SidebarContent
          spaces={spaces}
          totalCount={items.length}
          activeSpaceId={activeSpaceId}
          pathname={pathname}
          showAdmin={showAdmin}
          role={currentUser.role}
          collapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          onSelectSpace={handleSelectSpace}
        />
      </aside>

      {/* Slide-out Navigation Sheet (Mobile Spaces) */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="left"
          showCloseButton
          className="w-[280px] max-w-[85vw] gap-0 border-r border-border bg-card p-0"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Roma Vault Navigation</SheetTitle>
          </SheetHeader>
          <SidebarContent
            spaces={spaces}
            totalCount={items.length}
            activeSpaceId={activeSpaceId}
            pathname={pathname}
            showAdmin={showAdmin}
            role={currentUser.role}
            onSelectSpace={handleSelectSpace}
            onNavigate={() => setDrawerOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Content Column */}
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar (<md) */}
        <header className="roma-glass-chrome sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b px-3 md:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <RomaLogo compact />
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <RoleBadge role={currentUser.role} />
            {profileDropdown}
          </div>
        </header>

        {/* Mobile Role Preview Strip (<md) */}
        <div className="roma-glass-chrome flex items-center justify-between gap-2 border-b px-3 py-2 md:hidden">
          <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <span className="truncate font-medium text-roma-navy">
              {activeSpace ? activeSpace.name : pageTitle}
            </span>
          </div>
          {roleDropdown}
        </div>

        {/* Desktop & Tablet Top Header Bar (md+) */}
        <header className="roma-glass-chrome sticky top-0 z-20 hidden h-16 items-center justify-between gap-4 border-b px-6 md:flex xl:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <h1 className="truncate font-display text-lg font-semibold text-roma-navy">
              {pageTitle}
            </h1>
            {pathname === "/vault" && (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                {activeSpace ? activeSpace.name : "All Spaces"}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {roleDropdown}
            <Separator orientation="vertical" className="h-6" />
            {profileDropdown}
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="min-w-0 flex-1 px-4 py-5 pb-20 sm:px-6 md:py-6 md:pb-8 xl:px-8">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (<md) */}
      <nav
        aria-label="Mobile Navigation"
        className="roma-glass-chrome fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-4 border-t md:hidden"
      >
        <Link
          href="/vault"
          className={cn(
            "flex min-h-11 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors",
            pathname === "/vault" ? "text-primary" : "text-muted-foreground"
          )}
        >
          <KeyRound className="size-5" aria-hidden="true" />
          <span>Vault</span>
        </Link>

        <Link
          href="/templates"
          className={cn(
            "flex min-h-11 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors",
            pathname === "/templates" ? "text-primary" : "text-muted-foreground"
          )}
        >
          <LayoutTemplate className="size-5" aria-hidden="true" />
          <span>Templates</span>
        </Link>

        {showAdmin ? (
          <Link
            href="/admin"
            className={cn(
              "flex min-h-11 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors",
              pathname === "/admin" ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Settings2 className="size-5" aria-hidden="true" />
            <span>Admin</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={cn(
              "flex min-h-11 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors",
              drawerOpen ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Layers className="size-5" aria-hidden="true" />
            <span>Spaces</span>
          </button>
        )}

        <Link
          href="/profile"
          className={cn(
            "flex min-h-11 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors",
            pathname === "/profile" ? "text-primary" : "text-muted-foreground"
          )}
        >
          <UserCircle2 className="size-5" aria-hidden="true" />
          <span>Profile</span>
        </Link>
      </nav>
    </div>
  );
}
