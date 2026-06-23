"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { errorMessage, requiredText, type ActionState } from "./shared";

const imageTypes: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

export async function saveFloorPlan(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const floorId = requiredText(formData, "floorId", "Floor");
    const file = formData.get("planFile");
    let planImageUrl = String(formData.get("planImageUrl") ?? "").trim() || null;
    const planWidth = Number(formData.get("planWidth") ?? 1600);
    const planHeight = Number(formData.get("planHeight") ?? 900);
    if (!Number.isInteger(planWidth) || planWidth < 100 || !Number.isInteger(planHeight) || planHeight < 100) throw new Error("Plan width and height must be at least 100 pixels.");

    if (file instanceof File && file.size > 0) {
      const extension = imageTypes[file.type];
      if (!extension) throw new Error("Upload a PNG, JPEG, or WebP floor plan.");
      if (file.size > 10 * 1024 * 1024) throw new Error("Floor-plan images must be 10 MB or smaller.");
      const uploadDirectory = path.join(process.cwd(), "public", "uploads", "floorplans");
      await mkdir(uploadDirectory, { recursive: true });
      const filename = `${floorId}-${randomUUID()}.${extension}`;
      await writeFile(path.join(uploadDirectory, filename), Buffer.from(await file.arrayBuffer()));
      planImageUrl = `/uploads/floorplans/${filename}`;
    }
    if (planImageUrl && !planImageUrl.startsWith("/") && !/^https?:\/\//i.test(planImageUrl)) throw new Error("Use a local path or a valid HTTP image URL.");
    await prisma.floor.update({ where: { id: floorId }, data: { planImageUrl, planWidth, planHeight } });
    revalidatePath("/offices");
    revalidatePath("/seatplan");
    return { success: true, message: "Floor plan updated." };
  } catch (error) { return { success: false, message: errorMessage(error) }; }
}

export async function saveSeatLayout(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const floorId = requiredText(formData, "floorId", "Floor");
    const parsed: unknown = JSON.parse(requiredText(formData, "positions", "Seat positions"));
    if (!Array.isArray(parsed) || parsed.length > 300) throw new Error("Invalid seat layout.");
    const positions = parsed.map((value) => {
      if (!value || typeof value !== "object") throw new Error("Invalid seat position.");
      const item = value as Record<string, unknown>;
      const id = String(item.id ?? "");
      const posX = Number(item.posX); const posY = Number(item.posY); const rotation = Number(item.rotation); const mapWidth = Number(item.mapWidth); const mapHeight = Number(item.mapHeight);
      if (!id || ![posX, posY, rotation, mapWidth, mapHeight].every(Number.isFinite) || posX < 0 || posX > 100 || posY < 0 || posY > 100 || mapWidth < 2 || mapWidth > 15 || mapHeight < 2 || mapHeight > 15) throw new Error("One or more seat positions are outside the plan.");
      return { id, posX, posY, rotation: ((rotation % 360) + 360) % 360, mapWidth, mapHeight };
    });
    await prisma.$transaction(positions.map((position) => prisma.seat.updateMany({ where: { id: position.id, floorId }, data: { posX: position.posX, posY: position.posY, rotation: position.rotation, mapWidth: position.mapWidth, mapHeight: position.mapHeight } })));
    revalidatePath("/seatplan");
    return { success: true, message: "Seat layout saved." };
  } catch (error) { return { success: false, message: errorMessage(error) }; }
}
