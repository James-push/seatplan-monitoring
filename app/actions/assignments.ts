"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { dateOnly } from "@/lib/dates";
import { errorMessage, requiredText, type ActionState } from "./shared";

export async function assignSeat(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const seatId = requiredText(formData, "seatId", "Seat");
    const employeeId = requiredText(formData, "employeeId", "Employee");
    const shiftId = requiredText(formData, "shiftId", "Shift");
    const date = dateOnly(requiredText(formData, "date", "Date"));
    if (Number.isNaN(date.getTime())) throw new Error("Select a valid date.");

    await prisma.$transaction(async (tx) => {
      const [seat, employee, shift] = await Promise.all([
        tx.seat.findUnique({ where: { id: seatId } }),
        tx.employee.findUnique({ where: { id: employeeId } }),
        tx.shift.findUnique({ where: { id: shiftId } }),
      ]);
      if (!seat || seat.status !== "ACTIVE") throw new Error("Only physically active seats can be booked.");
      if (!employee || employee.status !== "ACTIVE") throw new Error("Only active employees can be assigned.");
      if (!shift || !shift.isActive) throw new Error("Select an active shift.");

      const seatConflict = await tx.seatAssignment.findFirst({ where: { seatId, shiftId, date, status: { not: "CANCELLED" } } });
      if (seatConflict) throw new Error("This seat is already booked for the selected date and shift.");
      const employeeConflict = await tx.seatAssignment.findFirst({ where: { employeeId, shiftId, date, status: { not: "CANCELLED" } } });
      if (employeeConflict) throw new Error("This employee already has a seat for the selected date and shift.");

      await tx.seatAssignment.create({ data: { seatId, employeeId, shiftId, date, status: "SCHEDULED" } });
    });

    revalidatePath("/");
    revalidatePath("/seatplan");
    return { success: true, message: "Seat booked for the selected date and shift." };
  } catch (error) {
    return { success: false, message: errorMessage(error) };
  }
}

export async function cancelAssignment(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const assignmentId = requiredText(formData, "assignmentId", "Assignment");
    await prisma.seatAssignment.update({ where: { id: assignmentId }, data: { status: "CANCELLED" } });
    revalidatePath("/");
    revalidatePath("/seatplan");
    return { success: true, message: "Assignment cancelled." };
  } catch (error) {
    return { success: false, message: errorMessage(error) };
  }
}
