import { Briefcase, Eye, ShieldCheck, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/vault";

export interface RomaLogoProps {
  compact?: boolean;
  showBadge?: boolean;
  badgeText?: string;
  className?: string;
}

export function RomaLogo({
  compact = false,
  showBadge = false,
  badgeText = "IT ADMIN",
  className,
}: RomaLogoProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center select-none",
        compact ? "gap-2.5" : "gap-3.5",
        className
      )}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn("shrink-0", compact ? "size-8" : "size-11")}
      >
        {/* Left Tower — Roma Olive */}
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

        {/* Right Tower — Roma Petrol Teal */}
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

        {/* Curved Architectural Horizon Swoop */}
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

      <div className="flex min-w-0 flex-col">
        <span
          className={cn(
            "font-display font-bold leading-none tracking-[-0.04em]",
            compact ? "text-[1.45rem]" : "text-[2.05rem]"
          )}
        >
          <span className="text-primary">r</span>
          <span className="text-roma-olive">o</span>
          <span className="text-primary">ma</span>
        </span>

        {!compact && (
          <>
            <span className="mt-1 text-[0.6rem] font-semibold tracking-[0.17em] text-muted-foreground uppercase sm:text-[0.625rem]">
              BUILDERS &amp; PROMOTERS PVT LTD
            </span>

            {showBadge && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-roma-gold bg-roma-gold-soft/80 px-2.5 py-0.5 font-display text-[0.625rem] font-bold tracking-[0.16em] text-roma-navy uppercase">
                  {badgeText}
                </span>
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-roma-gold/70"
                />
                <span className="text-[0.625rem] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  SINCE 1989
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

const ROLE_CONFIG: Record<
  UserRole,
  {
    label: string;
    icon: typeof ShieldCheck;
    containerClass: string;
    iconClass: string;
  }
> = {
  ADMIN: {
    label: "Admin",
    icon: ShieldCheck,
    containerClass: "border-roma-gold bg-roma-gold-soft text-roma-navy",
    iconClass: "text-roma-gold",
  },
  SUPERVISOR: {
    label: "Supervisor",
    icon: Briefcase,
    containerClass: "border-primary/20 bg-secondary text-secondary-foreground",
    iconClass: "text-primary",
  },
  OPERATOR: {
    label: "Operator",
    icon: Wrench,
    containerClass: "border-roma-olive/30 bg-roma-olive-soft text-[#4A611C]",
    iconClass: "text-roma-olive",
  },
  OBSERVER: {
    label: "Observer",
    icon: Eye,
    containerClass: "border-border bg-muted text-muted-foreground",
    iconClass: "text-muted-foreground",
  },
};

export function RoleBadge({ role, className }: RoleBadgeProps) {
  const config = ROLE_CONFIG[role];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide whitespace-nowrap",
        config.containerClass,
        className
      )}
    >
      <Icon className={cn("size-3.5 shrink-0", config.iconClass)} aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}
