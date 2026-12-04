"use server";

import { revalidatePath } from "next/cache";
import { apiFetch, ApiError } from "@/lib/api";
import { ScannerSummary } from "@/lib/types";

export interface CreateScannerState {
  error: string | null;
  created?: string;
}

export async function createScannerAction(
  _prev: CreateScannerState,
  formData: FormData,
): Promise<CreateScannerState> {
  const label = String(formData.get("label") ?? "").trim();
  const subcoId = String(formData.get("subcoId") ?? "");
  if (!label) {
    return { error: "Give the scanner the label printed on it, for example SC-01." };
  }
  try {
    const scanner = await apiFetch<ScannerSummary>("/scanners", {
      method: "POST",
      body: { label, ...(subcoId ? { subcoId } : {}) },
    });
    revalidatePath("/scanners");
    return { error: null, created: scanner.label };
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : "Could not add the scanner." };
  }
}

export async function setScannerStatusAction(
  scannerId: string,
  status: "active" | "retired",
): Promise<{ error?: string }> {
  try {
    await apiFetch(`/scanners/${scannerId}/status`, { method: "PATCH", body: { status } });
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : "Could not update the scanner." };
  }
  revalidatePath("/scanners");
  return {};
}
