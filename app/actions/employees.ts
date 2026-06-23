"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { errorMessage, requiredText, type ActionState } from "./shared";

export async function saveEmployee(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const id = String(formData.get("id") ?? "");
    const data = {
      fullName: requiredText(formData, "fullName", "Full name"),
      email: requiredText(formData, "email", "Email").toLowerCase(),
      department: requiredText(formData, "department", "Department"),
      team: String(formData.get("team") ?? "").trim() || null,
      homeOfficeId: String(formData.get("homeOfficeId") ?? "").trim() || null,
      status: String(formData.get("status") ?? "ACTIVE") === "INACTIVE" ? "INACTIVE" as const : "ACTIVE" as const,
    };
    if (!/^\S+@\S+\.\S+$/.test(data.email)) throw new Error("Enter a valid email address.");
    if (id) await prisma.employee.update({ where: { id }, data });
    else await prisma.employee.create({ data });
    revalidatePath("/employees");
    revalidatePath("/seatplan");
    return { success: true, message: id ? "Employee updated." : "Employee created." };
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
    return { success: false, message: code === "P2002" ? "That email is already in use." : errorMessage(error) };
  }
}

export async function deactivateEmployee(formData: FormData) {
  await prisma.employee.update({ where: { id: requiredText(formData, "id", "Employee") }, data: { status: "INACTIVE" } });
  revalidatePath("/employees");
  revalidatePath("/seatplan");
}
