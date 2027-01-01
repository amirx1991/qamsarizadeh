import type { Metadata } from "next";
import { JetBrains_Mono, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://qamsarizadeh.ir";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Amirhossein Qamsarizadeh — Senior Full-Stack Engineer",
    template: "%s | Amirhossein Qamsarizadeh",
  },
  description:
    "11+ years · Django & React · bento portfolio — healthcare platforms, trading systems, and production Kubernetes.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: "Amirhossein Qamsarizadeh — Senior Full-Stack Engineer",
    description:
      "Portfolio and CV featuring healthcare platforms, trading systems, and production Kubernetes engineering.",
    siteName: "qamsarizadeh.ir",
  },
  twitter: {
    card: "summary_large_image",
    title: "Amirhossein Qamsarizadeh — Senior Full-Stack Engineer",
    description:
      "Portfolio and CV featuring healthcare platforms, trading systems, and production Kubernetes engineering.",
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('cv-theme');
    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${syne.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
