"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { errorMessage, requiredText, type ActionState } from "./shared";

export async function saveSeat(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "");
    const floorId = requiredText(formData, "floorId", "Floor");
    const areaId = String(formData.get("areaId") ?? "").trim() || null;
    const row = Number(requiredText(formData, "row", "Row"));
    const column = Number(requiredText(formData, "column", "Column"));
    const requestedStatus = String(formData.get("status") ?? "ACTIVE");
    if (!Number.isInteger(row) || row < 1 || !Number.isInteger(column) || column < 1) throw new Error("Row and column must be positive whole numbers.");
    if (!["ACTIVE", "INACTIVE", "MAINTENANCE"].includes(requestedStatus)) throw new Error("Select a valid physical status.");
    if (areaId) {
      const area = await prisma.area.findUnique({ where: { id: areaId } });
      if (!area || area.floorId !== floorId) throw new Error("The selected area must belong to the selected floor.");
    }
    const data = { seatCode: requiredText(formData, "seatCode", "Seat code").toUpperCase(), floorId, areaId, row, column, status: requestedStatus as "ACTIVE" | "INACTIVE" | "MAINTENANCE", notes: String(formData.get("notes") ?? "").trim() || null };
    if (id) await prisma.seat.update({ where: { id }, data });
    else await prisma.seat.create({ data });
    revalidatePath("/seats");
    revalidatePath("/seatplan");
    return { success: true, message: id ? "Seat updated." : "Seat created." };
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
    return { success: false, message: code === "P2002" ? "Seat code or floor position is already in use." : errorMessage(error) };
  }
}
