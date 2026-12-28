import type { Metadata } from "next";
import { Space_Grotesk, Zen_Kaku_Gothic_New } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import theme from "@/theme";
import { CssBaseline, ThemeProvider } from "@mui/material";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import DayNightSync from "@/components/day-night-sync";
import { dayNightInitScript } from "@/lib/day-night";
import "./globals.css";

// サイト全体の書体。欧文も和文もこの一つでまかなう（トップの題字とコピーだけは別の書体を使う）
const baseFont = Zen_Kaku_Gothic_New({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-base",
});

// ページの題（欧文）に使う書体
const displayFont = Space_Grotesk({
  weight: ["700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://musicshio.com"),
  title: "music_shio",
  description: "文脈の波にかき消されそうな実在の温かさにスポットライトを。",
  // "./" は各ページ自身のパスに解決される
  alternates: { canonical: "./" },
  openGraph: { siteName: "music_shio", url: "./", type: "website" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className={`${baseFont.variable} ${displayFont.variable}`}>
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
