import { WorkspaceProvider } from "@/lib/workspaces/workspace-context";
import { AppShell } from "@/components/app/app-shell";

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AppLayout({ children }) {
  return (
    <WorkspaceProvider>
      <AppShell>{children}</AppShell>
    </WorkspaceProvider>
  );
}
