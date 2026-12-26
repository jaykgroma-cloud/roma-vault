"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  FileCheck2,
  KeyRound,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { RomaLogo } from "@/components/brand/roma-brand";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SECURITY_PILLARS = [
  {
    icon: ShieldCheck,
    title: "AES-256-GCM Field Encryption",
    description:
      "Sensitive credentials stay encrypted at rest and reveal only on explicit action.",
    iconWrapperClass: "bg-secondary text-primary border-primary/15",
  },
  {
    icon: LockKeyhole,
    title: "Zero Browser Cache Sessions",
    description:
      "No tokens, passwords, or card numbers are ever persisted in browser storage.",
    iconWrapperClass:
      "bg-roma-olive-soft text-roma-olive border-roma-olive/20",
  },
  {
    icon: FileCheck2,
    title: "Full Admin Audit Trail",
    description:
      "Every login, reveal, copy, and record update is logged by user, IP, and device.",
    iconWrapperClass: "bg-roma-gold-soft text-roma-gold border-roma-gold/30",
  },
] as const;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    redirectTimerRef.current = setTimeout(() => {
      toast.success("Signed in to Roma Vault (UI Preview)", {
        description: "Redirecting to your zero-cache credentials workspace.",
      });
      router.push("/vault");
    }, 650);
  }

  return (
    <main className="grid min-h-dvh w-full grid-cols-1 overflow-x-hidden bg-background lg:grid-cols-12">
      {/* Desktop Left Showcase Panel */}
      <section
        aria-label="Roma Vault Security Overview"
        className="relative isolate hidden flex-col justify-between overflow-hidden border-r border-border bg-[#F6F9FA] px-10 py-10 lg:col-span-7 lg:flex xl:px-16 xl:py-12"
      >
        {/* Ultra-subtle faded office interior */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center bg-no-repeat opacity-[0.36] saturate-[0.75] brightness-[1.08]"
          style={{
            backgroundImage:
              'url("/images/bgdrop.jpeg")',
          }}
        />
        {/* Bright luminous white veil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-white/80 via-[#F6F9FA]/68 to-white/84"
        />

        <header className="flex items-center justify-between gap-4">
          <RomaLogo showBadge badgeText="IT ADMIN" />
        </header>

        <div className="my-12 flex max-w-2xl flex-col gap-8">
          <div className="flex flex-col gap-4">
            <div className="inline-flex w-fit items-center gap-2 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-roma-gold"
              />
              <span>Corporate Security Architecture</span>
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-roma-navy xl:text-[2.85rem]">
              Encrypted Infrastructure &amp; Corporate Vault
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              Centralized credential custody for IT networks, site surveillance,
              corporate banking portals, and statutory records across Roma
              Builders &amp; Promoters Pvt. Ltd.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            {SECURITY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="roma-glass flex flex-col gap-3 rounded-xl p-4"
                >
                  <div
                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg border ${pillar.iconWrapperClass}`}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2 className="font-display text-sm font-semibold leading-snug text-roma-navy">
                      {pillar.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-5 text-xs text-muted-foreground">
          <span>
            Roma Builders &amp; Promoters Pvt. Ltd. &bull; Varanasi &bull;
            Internal Use Only
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#4A611C]">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-roma-olive"
            />
            Portal Ready
          </span>
        </footer>
      </section>

      {/* Right Sign-In Column (Centered full-width architectural view on <lg) */}
      <section className="relative isolate flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#F6F9FA] px-4 py-8 sm:px-8 lg:col-span-5 lg:bg-background lg:px-10 xl:px-14">
        {/* Mobile & Tablet faded office backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center bg-no-repeat opacity-[0.34] saturate-[0.75] brightness-[1.08] lg:hidden"
          style={{
            backgroundImage:
              'url("/images/bgdrop.jpeg")',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-white/75 via-[#F6F9FA]/65 to-white/80 lg:hidden"
        />

        <div className="w-full max-w-md">
          {/* Compact Brand Mark on Mobile & Tablet */}
          <div className="mb-6 flex flex-col items-center gap-2 lg:hidden">
            <RomaLogo compact />
            <span className="inline-flex items-center rounded-full border border-roma-gold bg-roma-gold-soft/80 px-2.5 py-0.5 font-display text-[0.625rem] font-bold tracking-[0.16em] text-roma-navy uppercase">
              IT ADMIN &bull; VAULT PORTAL
            </span>
          </div>

          <Card className="roma-glass w-full rounded-2xl py-7 sm:py-8">
            <CardHeader className="gap-3 px-6 sm:px-8">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-roma-olive/25 bg-roma-olive-soft px-3 py-1 text-xs font-medium text-[#4A611C]">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-roma-olive"
                />
                <span>Zero-Cache Session Active</span>
              </div>

              <div className="flex flex-col gap-1">
                <CardTitle className="font-display text-2xl font-semibold tracking-tight text-roma-navy">
                  Sign in to Vault
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                  Use your authorized Roma Builders corporate account to access
                  protected credentials.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="px-6 pt-2 sm:px-8">
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="corporate-email"
                    className="text-sm font-medium text-roma-navy"
                  >
                    Corporate Email
                  </Label>
                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      id="corporate-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      disabled={isSubmitting}
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="itadmin@romabuilders.in"
                      className="h-11 min-h-11 rounded-lg border-input bg-card pr-3.5 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/20"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="vault-password"
                    className="text-sm font-medium text-roma-navy"
                  >
                    Password
                  </Label>
                  <div className="relative">
                    <KeyRound
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      id="vault-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      disabled={isSubmitting}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      className="h-11 min-h-11 rounded-lg border-input bg-card pr-12 pl-10 font-mono text-sm text-foreground placeholder:font-sans placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      disabled={isSubmitting}
                      className="absolute top-1/2 right-0 flex h-11 min-h-11 w-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-roma-navy focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 h-11 min-h-11 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 focus-visible:ring-primary/30"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Vault</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </>
                  )}
                </Button>

                <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/70 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                  <ShieldCheck
                    className="mt-0.5 size-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>
                    Authorized internal access only. Sessions remain in memory
                    and are monitored in the Admin Audit Log.
                  </span>
                </div>
              </form>
            </CardContent>
          </Card>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            <span className="hidden lg:inline">
              Need access? Contact IT Administration at Head Office, Varanasi.
            </span>
            <span className="lg:hidden">
              Roma Builders &amp; Promoters Pvt. Ltd. &bull; Varanasi &bull;
              Internal Use Only
            </span>
          </p>
        </div>
      </section>
    </main>
  );
}
