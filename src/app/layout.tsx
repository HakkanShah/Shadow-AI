import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  variable: "--font-sans",
  src: "./fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
});
const mono = localFont({
  variable: "--font-mono",
  preload: false,
  src: [
    { path: "./fonts/jetbrains-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/jetbrains-mono-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/jetbrains-mono-latin-600-normal.woff2", weight: "600" },
  ],
});

export const metadata: Metadata = {
  title: "Shadow — the AI overlay your screen-share can't see",
  description:
    "An invisible desktop overlay for interviews, aptitude rounds, coding, and meetings. Local-first via Whisper + Ollama. Excluded from Zoom, Teams, Meet.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
          (() => {
            const media = matchMedia('(prefers-color-scheme: light)');
            function apply() {
              let theme;
              try { theme = localStorage.getItem('shadow-theme'); } catch {}
              document.documentElement.dataset.theme = theme === 'light' || theme === 'dark' ? theme : media.matches ? 'light' : 'dark';
            }
            apply();
            media.addEventListener('change', apply);
            window.addEventListener('storage', apply);
          })();
        `,
          }}
        />
      </head>
      <body className={`${inter.variable} ${mono.variable}`}>{children}</body>
    </html>
  );
}
