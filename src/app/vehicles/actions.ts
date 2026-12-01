"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";

export interface CreateVehicleState {
  error: string | null;
}

export async function createVehicleAction(
  _prevState: CreateVehicleState,
  formData: FormData,
): Promise<CreateVehicleState> {
  const plate = String(formData.get("plate") ?? "");
  const bodyType = String(formData.get("bodyType") ?? "");
  const subcoId = String(formData.get("subcoId") ?? "");

  try {
    await apiFetch("/vehicles", {
      method: "POST",
      body: {
        plate,
        bodyType,
        ...(subcoId ? { subcoId } : {}),
      },
    });
  } catch (err) {
    const message = err instanceof ApiError ? err.message : "Could not create the vehicle.";
    return { error: message };
  }

  revalidatePath("/vehicles");
  redirect("/vehicles");
}

export interface SetStatusResult {
  error?: string;
}

export async function setVehicleStatusAction(
  vehicleId: string,
  status: "active" | "out_of_service",
): Promise<SetStatusResult> {
  try {
    await apiFetch(`/vehicles/${vehicleId}/status`, { method: "PATCH", body: { status } });
  } catch (err) {
    const message = err instanceof ApiError ? err.message : "Could not update the vehicle.";
    return { error: message };
  }
  revalidatePath("/vehicles");
  return {};
}

export interface ReportDamageInput {
  view: "front" | "left" | "right" | "rear";
  positionX: number;
  positionY: number;
  note?: string;
  /** Made once in the browser per report and reused on retry, so a double click never files it twice. */
  idempotencyKey: string;
}

/** POST /vehicles/:id/damage as a dispatcher (fleetly#27), e.g. after an inspection at the depot. */
export async function reportDamageAction(
  vehicleId: string,
  input: ReportDamageInput,
): Promise<{ damageId?: string; error?: string }> {
  try {
    const damage = await apiFetch<{ id: string }>(`/vehicles/${vehicleId}/damage`, {
      method: "POST",
      body: { ...input, note: input.note?.trim() || undefined },
    });
    return { damageId: damage.id };
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : "Could not report this damage." };
  }
}

export async function createDamagePhotoIntentAction(
  vehicleId: string,
  damageId: string,
  input: { mimeType: string; byteSize: number; checksum: string; originalFilename: string; capturedAt: string },
): Promise<{ intent?: { photoId: string; uploadUrl: string }; error?: string }> {
  try {
    const intent = await apiFetch<{ photoId: string; uploadUrl: string }>(
      `/vehicles/${vehicleId}/damage/${damageId}/photos`,
      { method: "POST", body: input },
    );
    return { intent };
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : "Could not prepare the photo upload." };
  }
}

export async function confirmDamagePhotoAction(vehicleId: string, damageId: string, photoId: string): Promise<{ error?: string }> {
  try {
    await apiFetch(`/vehicles/${vehicleId}/damage/${damageId}/photos/${photoId}/confirm`, { method: "POST" });
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : "Could not confirm the photo." };
  }
  revalidatePath(`/vehicles/${vehicleId}`);
  return {};
}

/** POST /vehicles/:id/transfer (fleetly#28), general admin only. */
export async function transferVehicleAction(vehicleId: string, toSubcoId: string): Promise<{ error?: string }> {
  try {
    await apiFetch(`/vehicles/${vehicleId}/transfer`, { method: "POST", body: { toSubcoId } });
  } catch (err) {
    return { error: err instanceof ApiError ? err.message : "Could not transfer the vehicle." };
  }
  revalidatePath(`/vehicles/${vehicleId}`);
  revalidatePath("/vehicles");
  return {};
}
