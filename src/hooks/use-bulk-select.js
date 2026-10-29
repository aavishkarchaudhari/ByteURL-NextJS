"use client";

import { useCallback, useState } from "react";

export function useBulkSelect(items = []) {
  const [selectedIds, setSelectedIds] = useState([]);

  const allPageIds = items.map((item) => item.id);
  const selectedOnPage = allPageIds.filter((id) => selectedIds.includes(id));
  const isAllSelected =
    allPageIds.length > 0 && selectedOnPage.length === allPageIds.length;
  const isIndeterminate =
    selectedOnPage.length > 0 && selectedOnPage.length < allPageIds.length;

  const toggleOne = useCallback((id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleAll = useCallback(() => {
    setSelectedIds((prev) => {
      const allSelected =
        allPageIds.length > 0 &&
        allPageIds.every((id) => prev.includes(id));
      if (allSelected) {
        return prev.filter((id) => !allPageIds.includes(id));
      }
      const newIds = new Set([...prev, ...allPageIds]);
      return Array.from(newIds);
    });
  }, [allPageIds]);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  return {
    selectedIds,
    setSelectedIds,
    isAllSelected,
    isIndeterminate,
    toggleOne,
    toggleAll,
    clearSelection,
  };
}

