"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { workspaceService } from "./workspaceService";

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [workspaces, setWorkspaces] = useState([]);
  const [currentWorkspace, setCurrentWorkspace] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  async function refreshWorkspaces() {
    setIsLoading(true);
    setError(null);
    try {
      const nextWorkspaces = await workspaceService.listWorkspaces();
      setWorkspaces(nextWorkspaces);
      setCurrentWorkspace(
        (current) =>
          nextWorkspaces.find((item) => item.id === current?.id) ??
          nextWorkspaces[0] ??
          null
      );
    } catch (nextError) {
      setError(nextError);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isActive = true;

    workspaceService
      .listWorkspaces()
      .then((nextWorkspaces) => {
        if (!isActive) return;
        setWorkspaces(nextWorkspaces);
        setCurrentWorkspace(nextWorkspaces[0] ?? null);
      })
      .catch((nextError) => {
        if (isActive) setError(nextError);
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      workspaces,
      currentWorkspace,
      role: currentWorkspace?.role ?? null,
      isLoading,
      error,
      refreshWorkspaces,
      setCurrentWorkspace,
    }),
    [workspaces, currentWorkspace, isLoading, error]
  );
  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context)
    throw new Error("useWorkspace must be used within WorkspaceProvider.");
  return context;
}
