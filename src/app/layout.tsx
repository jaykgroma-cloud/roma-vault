import type { Metadata } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Outfit } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-outfit",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "Roma Vault | IT & Corporate Credentials Portal",
  description:
    "Encrypted IT infrastructure and corporate credentials portal for Roma Builders & Promoters Pvt. Ltd.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        outfit.variable,
        ibmPlexSans.variable,
        jetbrainsMono.variable
      )}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased overflow-x-hidden">
        <TooltipProvider delay={200}>
          {children}
          <Toaster
            theme="light"
            position="bottom-right"
            richColors
            closeButton
          />
        </TooltipProvider>
      </body>
    </html>
  );
}
