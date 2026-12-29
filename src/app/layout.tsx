import type { Metadata, Viewport } from "next";
import { Anek_Latin, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { AppStateProvider } from "@/lib/app-state";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Toasts } from "@/components/layout/Toasts";
import { THEME_COLORS, THEME_INIT_SCRIPT } from "@/lib/theme";

// Anek and IBM Plex both have matching Devanagari families, ready for the Hindi edition.
const anek = Anek_Latin({ variable: "--font-anek", subsets: ["latin"] });
const plex = IBM_Plex_Sans({ variable: "--font-plex", subsets: ["latin"] });
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: {
    default: "OHMSETU · Learn. Simulate. Build.",
    template: "%s · OHMSETU",
  },
  description:
    "OHMSETU is an interactive electronics learning, simulation and innovation platform. Explore components, simulate circuits in a virtual lab, play engineering games and build real projects.",
  applicationName: "OHMSETU",
};

export const viewport: Viewport = {
  themeColor: THEME_COLORS.dark,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anek.variable} ${plex.variable} ${mono.variable} h-full antialiased`} data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Sets the saved light/dark theme before first paint to avoid a flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <AppStateProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded focus:bg-cyan-ohm focus:px-3 focus:py-2 focus:text-on-accent">
            Skip to content
          </a>
          <Navbar />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <Toasts />
        </AppStateProvider>
      </body>
    </html>
  );
}
