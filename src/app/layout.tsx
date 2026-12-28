import type { Metadata } from "next";
import { Jost, Zen_Kaku_Gothic_New } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import theme from "@/theme";
import { CssBaseline, ThemeProvider } from "@mui/material";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import DayNightSync from "@/components/day-night-sync";
import { dayNightInitScript } from "@/lib/day-night";
import "./globals.css";

const baseFont = Zen_Kaku_Gothic_New({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-base",
});

const latinFont = Jost({
  weight: "500",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-latin",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://musicshio.com"),
  title: { default: "music_shio", template: "%s | music_shio" },
  description: "文脈の波にかき消されそうな実在の温かさにスポットライトを。",
  alternates: { canonical: "./" },
  openGraph: { siteName: "music_shio", url: "./", type: "website", locale: "ja_JP" },
  twitter: { card: "summary_large_image" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className={`${baseFont.variable} ${latinFont.variable}`}>
        <script dangerouslySetInnerHTML={{ __html: dayNightInitScript }} />
        <InitColorSchemeScript attribute="class" defaultMode="light" />
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme} defaultMode="light">
            <CssBaseline />
            <DayNightSync />
            {children}
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
