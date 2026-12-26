import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { VaultPreviewProvider } from "@/context/vault-preview-context";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <VaultPreviewProvider>
      <AppShell>{children}</AppShell>
    </VaultPreviewProvider>
  );
}
