"use client";

import {
  type ChangeEvent,
  type FormEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  MonitorSmartphone,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { RoleBadge } from "@/components/brand/roma-brand";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useVaultPreview } from "@/context/vault-preview-context";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types/vault";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  barClass: string;
  textClass: string;
} {
  if (!password) {
    return {
      score: 0,
      label: "Enter a new password",
      barClass: "bg-border",
      textClass: "text-muted-foreground",
    };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) {
    return {
      score,
      label: "Weak",
      barClass: "bg-destructive",
      textClass: "text-destructive",
    };
  }
  if (score <= 3) {
    return {
      score,
      label: "Moderate",
      barClass: "bg-roma-gold",
      textClass: "text-roma-navy",
    };
  }
  return {
    score,
    label: score === 5 ? "Very Strong" : "Strong",
    barClass: "bg-roma-olive",
    textClass: "text-[#4A611C]",
  };
}

function subscribeViewport(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function getClientViewportSnapshot(): string {
  const ua = navigator.userAgent;
  const browser = ua.includes("Edg")
    ? "Edge"
    : ua.includes("Chrome")
      ? "Chrome"
      : ua.includes("Safari")
        ? "Safari"
        : ua.includes("Firefox")
          ? "Firefox"
          : "Browser";
  const os = ua.includes("Windows")
    ? "Windows"
    : ua.includes("iPad")
      ? "iPadOS"
      : ua.includes("iPhone")
        ? "iOS"
        : ua.includes("Android")
          ? "Android"
          : ua.includes("Mac")
            ? "macOS"
            : "Linux";
  return `${browser} • ${os} (${window.innerWidth}×${window.innerHeight})`;
}

function getServerViewportSnapshot(): string {
  return "Active Web Session";
}

function IdentityDetailsForm({ user }: { user: UserProfile }) {
  const { updateCurrentUserProfile } = useVaultPreview();
  const [fullName, setFullName] = useState(user.fullName);
  const [designation, setDesignation] = useState(user.designation);
  const [department, setDepartment] = useState(user.department);

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedDesignation = designation.trim();
    const trimmedDepartment = department.trim();

    if (!trimmedName || !trimmedDesignation) {
      toast.error("Full Name and Designation are required.");
      return;
    }

    updateCurrentUserProfile({
      fullName: trimmedName,
      designation: trimmedDesignation,
      department: trimmedDepartment || user.department,
    });
    toast.success("Profile details updated", {
      description: "Live identity synced across header and sidebar.",
    });
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-lg font-semibold text-roma-navy">
          Identity Details
        </h2>
        <p className="text-xs text-muted-foreground">
          Changes update your header, sidebar, and audit log attribution in this
          preview session.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="profile-fullname">Full Name</Label>
          <Input
            id="profile-fullname"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="h-11 bg-white/85 md:h-10"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="profile-designation">Designation</Label>
          <Input
            id="profile-designation"
            required
            value={designation}
            onChange={(event) => setDesignation(event.target.value)}
            className="h-11 bg-white/85 md:h-10"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="profile-department">Department</Label>
          <Input
            id="profile-department"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className="h-11 bg-white/85 md:h-10"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="profile-email">Corporate Email</Label>
          <Input
            id="profile-email"
            value={user.email}
            disabled
            className="h-11 bg-muted/60 font-mono text-xs md:h-10"
          />
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <Button
          type="submit"
          className="h-11 min-h-11 w-full bg-primary px-5 text-primary-foreground hover:bg-primary/90 sm:w-auto md:h-10 md:min-h-10"
        >
          <Save className="size-4" aria-hidden="true" />
          <span>Save Changes</span>
        </Button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const {
    currentUser,
    spaces,
    assignedSpaceIdsByUser,
    updateCurrentUserProfile,
  } = useVaultPreview();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  const deviceSummary = useSyncExternalStore(
    subscribeViewport,
    getClientViewportSnapshot,
    getServerViewportSnapshot
  );

  const assignedSpaceNames = (assignedSpaceIdsByUser[currentUser.id] ?? [])
    .map((id) => spaces.find((space) => space.id === id)?.name)
    .filter((name): name is string => Boolean(name));

  const strength = getPasswordStrength(newPassword);
  const strengthWidth = `${(strength.score / 5) * 100}%`;

  function handleAvatarFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      toast.error("Unsupported file format", {
        description: "Please upload a PNG, JPEG, or WebP image.",
      });
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Image exceeds 2MB limit", {
        description: "Please select a smaller profile photo.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateCurrentUserProfile({ avatarUrl: reader.result });
        toast.success("Profile photo updated", {
          description: "Stored in memory only for this session.",
        });
      }
    };
    reader.onerror = () => {
      toast.error("Could not read selected image file.");
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveAvatar() {
    updateCurrentUserProfile({ avatarUrl: undefined });
    toast.success("Profile photo removed");
  }

  function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentPassword) {
      toast.error("Enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    toast.success("Password updated (UI Preview)", {
      description: "Active zero-cache credentials validated successfully.",
    });
  }

  function handleSignOutEverywhere() {
    toast.info("Signed out of all active sessions");
    router.push("/login");
  }

  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
      {/* Left Column: Interactive Profile Identity Card */}
      <section className="lg:col-span-5">
        <Card className="roma-glass rounded-2xl py-6 sm:py-7">
          <CardContent className="flex flex-col items-center gap-5 px-5 text-center sm:px-7">
            <div className="relative">
              <Avatar className="size-24 h-24 w-24 ring-2 ring-roma-gold/40">
                {currentUser.avatarUrl && (
                  <AvatarImage
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName}
                  />
                )}
                <AvatarFallback className="bg-secondary font-display text-2xl font-semibold text-secondary-foreground">
                  {getInitials(currentUser.fullName)}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload profile photo"
                className="absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full border-2 border-white bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              >
                <Camera className="size-4" aria-hidden="true" />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarFileChange}
              className="hidden"
              aria-hidden="true"
            />

            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="h-11 min-h-11 border-primary/25 bg-white/85 px-4 text-xs font-medium text-primary hover:bg-secondary md:h-9 md:min-h-9"
              >
                <Upload className="size-3.5" aria-hidden="true" />
                <span>Upload Photo</span>
              </Button>

              {currentUser.avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleRemoveAvatar}
                  className="h-11 min-h-11 px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive md:h-9 md:min-h-9"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  <span>Remove Photo</span>
                </Button>
              )}
            </div>

            <p className="text-[0.6875rem] text-muted-foreground">
              PNG, JPEG, or WebP &bull; Max 2MB &bull; Kept in memory only
            </p>

            <Separator />

            <div className="flex w-full flex-col items-center gap-1.5">
              <h1 className="font-display text-2xl font-semibold text-roma-navy">
                {currentUser.fullName}
              </h1>
              <p className="text-sm font-medium text-foreground">
                {currentUser.designation}
              </p>
              <p className="text-xs text-muted-foreground">
                {currentUser.department}
              </p>
              <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                {currentUser.email}
              </p>
              <div className="pt-2">
                <RoleBadge role={currentUser.role} />
              </div>
            </div>

            <Separator />

            <div className="flex w-full flex-col gap-2 text-left">
              <span className="text-[0.6875rem] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Assigned Vault Spaces
              </span>
              <div className="flex flex-wrap gap-1.5">
                {assignedSpaceNames.map((spaceName) => (
                  <span
                    key={spaceName}
                    className="inline-flex items-center rounded-full border border-border bg-white/75 px-2.5 py-1 text-xs font-medium text-roma-navy"
                  >
                    {spaceName}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Right Column: Editable Identity + Password & Zero-Cache Security */}
      <section className="flex flex-col gap-5 lg:col-span-7 lg:gap-6">
        <Card className="roma-glass rounded-2xl py-6">
          <CardContent className="px-5 sm:px-7">
            <IdentityDetailsForm key={currentUser.id} user={currentUser} />
          </CardContent>
        </Card>

        <Card className="roma-glass rounded-2xl py-6">
          <CardContent className="flex flex-col gap-6 px-5 sm:px-7">
            <form
              onSubmit={handlePasswordSubmit}
              className="flex flex-col gap-4"
            >
              <div className="flex items-start gap-2.5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-secondary text-primary">
                  <KeyRound className="size-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-roma-navy">
                    Change Password
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Use a unique corporate passphrase with mixed case, digits,
                    and symbols.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input
                    id="current-password"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    placeholder="Enter current password"
                    className="h-11 bg-white/85 font-mono placeholder:font-sans md:h-10"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="new-password">New Password</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      placeholder="Minimum 8 characters"
                      className="h-11 bg-white/85 pr-11 font-mono placeholder:font-sans md:h-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={
                        showNewPassword
                          ? "Hide new password"
                          : "Show new password"
                      }
                      className="absolute top-1/2 right-0 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-r-lg text-muted-foreground hover:text-roma-navy md:h-10 md:w-10"
                    >
                      {showNewPassword ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type={showNewPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Re-enter new password"
                    className="h-11 bg-white/85 font-mono placeholder:font-sans md:h-10"
                  />
                </div>
              </div>

              {/* Password Strength Meter */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Password Strength
                  </span>
                  <span className={cn("font-medium", strength.textClass)}>
                    {strength.label}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      strength.barClass
                    )}
                    style={{ width: strengthWidth }}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  className="h-11 min-h-11 w-full bg-primary px-5 text-primary-foreground hover:bg-primary/90 sm:w-auto md:h-10 md:min-h-10"
                >
                  Update Password
                </Button>
              </div>
            </form>

            <Separator />

            {/* Active Zero-Cache Session Strip */}
            <div className="flex flex-col gap-3 rounded-xl border border-roma-olive/25 bg-roma-olive-soft/75 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-full bg-roma-olive"
                    />
                    <span className="text-sm font-semibold text-[#4A611C]">
                      Browser Session Active
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4A611C]/85">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <ShieldCheck className="size-3.5" aria-hidden="true" />
                      No Browser Storage / Cache Enforced
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[0.6875rem]">
                      <MonitorSmartphone
                        className="size-3.5"
                        aria-hidden="true"
                      />
                      {deviceSummary}
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleSignOutEverywhere}
                  className="h-11 min-h-11 shrink-0 md:h-9 md:min-h-9"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  <span>Sign Out Everywhere</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
