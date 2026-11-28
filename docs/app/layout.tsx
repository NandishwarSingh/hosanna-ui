import type { Metadata } from "next";
import { ThemeProvider, ThemeScript, ToastProvider, TooltipProvider } from "hosanna-ui";
import { Sidebar, ThemeControls } from "@/components/docs-chrome";
import "./globals.css";

export const metadata: Metadata = {
  title: "hosanna ui",
  description:
    "A dark-first React component library and design system. Vanilla CSS tokens, hand-built accessible behaviour, no styling-framework dependency.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: ThemeScript writes data-theme onto <html>
    // before React hydrates, so the server markup and the DOM legitimately
    // differ on this one element.
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript defaultTheme="dark" />
      </head>
      <body>
        <ThemeProvider defaultTheme="dark">
          <ToastProvider position="bottom-right">
            <TooltipProvider>
              <div className="docs">
                <Sidebar />
                <main className="docs__main">
                  <ThemeControls />
                  {children}
                </main>
              </div>
            </TooltipProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
