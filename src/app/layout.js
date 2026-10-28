import {
  Spectral,
  Inter,
  Plus_Jakarta_Sans,
  Manrope,
  Geist_Mono,
} from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const fontDisplay = Spectral({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  display: "swap",
});

const fontHeading = Inter({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  display: "swap",
});

const fontBody = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const fontLogo = Manrope({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const fontMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "ByteURL - Short links. Sharper insight.",
    template: "%s | ByteURL",
  },
  description:
    "ByteURL turns long URLs into fast, trackable links with smart routing and built-in safety checks.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${fontDisplay.variable} ${fontHeading.variable} ${fontBody.variable} ${fontLogo.variable} ${fontMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <a
            href="#main-content"
            className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:shadow-md"
          >
            Skip to content
          </a>
          {children}
        <Toaster
            theme="light"
            position="bottom-right"
            richColors
            toastOptions={{
              style: {
                background: "var(--glass-fill)",
                backdropFilter: "blur(6px)",
                border: "1px solid var(--glass-border)",
                borderRadius: "var(--radius-md)",
                color: "var(--foreground)",
                fontFamily: "var(--font-body)",
                fontSize: "14px",
              },
            }}
        />
      </body>
    </html>
  );
}
