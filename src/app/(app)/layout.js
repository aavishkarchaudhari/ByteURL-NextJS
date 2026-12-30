import { AppShell } from "@/components/app/app-shell";

// App routes are gated by client-side AuthGuard in AppShell until auth resolves,
// so opt this segment out of static instant-navigation validation.
export const instant = false;

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AppLayout({ children }) {
  return <AppShell>{children}</AppShell>;
}
