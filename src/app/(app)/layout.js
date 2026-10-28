import { WorkspaceProvider } from "@/lib/workspaces/workspace-context";
import { AppShell } from "@/components/app/app-shell";

export default function AppLayout({ children }) {
  return (
    <WorkspaceProvider>
      <AppShell>{children}</AppShell>
    </WorkspaceProvider>
  );
}
