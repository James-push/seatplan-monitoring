"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { errorMessage, requiredText, type ActionState } from "./shared";

function result(error: unknown): ActionState {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  return { success: false, message: code === "P2002" ? "A record with that name, code, asset tag, or seat already exists." : errorMessage(error) };
}

export async function saveOffice(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "");
    const data = { code: requiredText(formData, "code", "Office code").toUpperCase(), name: requiredText(formData, "name", "Office name"), address: String(formData.get("address") ?? "").trim() || null };
    if (id) await prisma.office.update({ where: { id }, data }); else await prisma.office.create({ data });
    revalidatePath("/offices");
    revalidatePath("/seatplan");
    return { success: true, message: id ? "Office updated." : "Office created." };
  } catch (error) { return result(error); }
}

export async function saveShift(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "");
    const data = { name: requiredText(formData, "name", "Shift name"), startTime: requiredText(formData, "startTime", "Start time"), endTime: requiredText(formData, "endTime", "End time"), isActive: String(formData.get("isActive") ?? "true") === "true" };
    if (id) await prisma.shift.update({ where: { id }, data }); else await prisma.shift.create({ data });
    revalidatePath("/shifts");
    revalidatePath("/seatplan");
    return { success: true, message: id ? "Shift updated." : "Shift created." };
  } catch (error) { return result(error); }
}

export async function saveWorkstation(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "");
    const data = { name: requiredText(formData, "name", "PC name"), assetTag: String(formData.get("assetTag") ?? "").trim() || null, seatId: String(formData.get("seatId") ?? "").trim() || null, notes: String(formData.get("notes") ?? "").trim() || null };
    if (id) await prisma.workstation.update({ where: { id }, data }); else await prisma.workstation.create({ data });
    revalidatePath("/workstations");
    revalidatePath("/seatplan");
    return { success: true, message: id ? "Workstation updated." : "Workstation created." };
  } catch (error) { return result(error); }
}
