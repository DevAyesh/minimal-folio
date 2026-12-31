import { Cat } from "@/components/Cat";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "next-themes";
import { owner, site, cat } from "@/data/profile";
import { Shell } from "@/components/Shell";
import { Intro } from "@/components/Intro";
import "./globals.css";
export const metadata = {
  metadataBase: site ? new URL(site) : undefined,
  title: { default: owner, template: "%s · " + owner },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={GeistSans.variable + " " + GeistMono.variable}
    >
      <body>
        <ThemeProvider>
          <script
            dangerouslySetInnerHTML={{
              __html: `
            if (location.pathname === "/" && !location.hash &&
                !matchMedia("(prefers-reduced-motion: reduce)").matches) {
              const root = document.documentElement;
              root.dataset.opening = "pending";
              setTimeout(() => {
                if (root.dataset.opening === "pending") delete root.dataset.opening;
              }, 2400);
            }
          `,
            }}
          />
          <Intro />
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Shell />
          <main id="main" tabIndex={-1}>
            {children}
            {cat && <Cat />}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
