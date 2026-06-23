import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../app/generated/prisma/client";

const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: "file:./dev.db" }) });

function today() {
  const value = new Date();
  value.setHours(0, 0, 0, 0);
  return value;
}

async function main() {
  await prisma.seatAssignment.deleteMany();
  await prisma.workstation.deleteMany();
  await prisma.seat.deleteMany();
  await prisma.area.deleteMany();
  await prisma.floor.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.office.deleteMany();

  const makati = await prisma.office.create({ data: { code: "MKT", name: "Makati HQ", address: "Ayala Avenue, Makati" } });
  const bgc = await prisma.office.create({ data: { code: "BGC", name: "BGC Hub", address: "Bonifacio Global City, Taguig" } });
  const makatiFloor = await prisma.floor.create({ data: { officeId: makati.id, name: "Operations Floor", level: 8, sortOrder: 1, planImageUrl: "/floorplans/makati-demo.svg", planWidth: 1600, planHeight: 900 } });
  const bgcFloor = await prisma.floor.create({ data: { officeId: bgc.id, name: "Collaboration Floor", level: 12, sortOrder: 1, planImageUrl: "/floorplans/bgc-demo.svg", planWidth: 1600, planHeight: 900 } });
  const [north, south, studio] = await Promise.all([
    prisma.area.create({ data: { floorId: makatiFloor.id, name: "North Wing" } }),
    prisma.area.create({ data: { floorId: makatiFloor.id, name: "South Wing" } }),
    prisma.area.create({ data: { floorId: bgcFloor.id, name: "Studio" } }),
  ]);

  const seats = [];
  for (let row = 1; row <= 4; row++) {
    for (let column = 1; column <= 6; column++) {
      seats.push(await prisma.seat.create({ data: { seatCode: `MKT-${String.fromCharCode(64 + row)}${column}`, floorId: makatiFloor.id, areaId: row <= 2 ? north.id : south.id, row, column, posX: 12 + (column - 1) * 14.8, posY: 22 + (row - 1) * 19, mapWidth: 5.5, mapHeight: 8, status: row === 4 && column === 6 ? "MAINTENANCE" : "ACTIVE", notes: row === 4 && column === 6 ? "Monitor replacement" : null } }));
    }
  }
  for (let row = 1; row <= 2; row++) {
    for (let column = 1; column <= 6; column++) {
      seats.push(await prisma.seat.create({ data: { seatCode: `BGC-${String.fromCharCode(64 + row)}${column}`, floorId: bgcFloor.id, areaId: studio.id, row, column, posX: 12 + (column - 1) * 14.8, posY: 35 + (row - 1) * 28, mapWidth: 5.5, mapHeight: 9, status: "ACTIVE" } }));
    }
  }

  for (let index = 0; index < 18; index++) {
    await prisma.workstation.create({ data: { name: `PC-${String(index + 1).padStart(3, "0")}`, assetTag: `ASSET-${1001 + index}`, seatId: seats[index].id } });
  }

  const morning = await prisma.shift.create({ data: { name: "Morning Shift", startTime: "06:00", endTime: "15:00" } });
  const night = await prisma.shift.create({ data: { name: "Night Shift", startTime: "21:00", endTime: "06:00" } });
  const people = [
    ["Amelia Santos", "amelia.santos@example.com", "Operations", "Workplace", makati.id],
    ["Noah Reyes", "noah.reyes@example.com", "Engineering", "Platform", makati.id],
    ["Mia Cruz", "mia.cruz@example.com", "Finance", "Accounting", makati.id],
    ["Liam Garcia", "liam.garcia@example.com", "Customer Success", "Enterprise", makati.id],
    ["Sophia Lim", "sophia.lim@example.com", "People", "Talent", bgc.id],
    ["Ethan Tan", "ethan.tan@example.com", "Engineering", "Applications", bgc.id],
    ["Isabella Flores", "isabella.flores@example.com", "Marketing", "Brand", bgc.id],
    ["Lucas Mendoza", "lucas.mendoza@example.com", "Security", "Facilities", makati.id],
  ] as const;
  const employees = [];
  for (const [fullName, email, department, team, homeOfficeId] of people) employees.push(await prisma.employee.create({ data: { fullName, email, department, team, homeOfficeId } }));

  await prisma.seatAssignment.createMany({ data: [
    { seatId: seats[0].id, employeeId: employees[0].id, shiftId: morning.id, date: today(), status: "ACTIVE" },
    { seatId: seats[1].id, employeeId: employees[1].id, shiftId: morning.id, date: today(), status: "ACTIVE" },
    { seatId: seats[0].id, employeeId: employees[4].id, shiftId: night.id, date: today(), status: "SCHEDULED" },
    { seatId: seats[24].id, employeeId: employees[5].id, shiftId: morning.id, date: today(), status: "ACTIVE" },
  ] });
}

main().then(() => console.log("Seeded 2 offices, 36 seats, 18 PCs, 2 shifts, 8 employees, and today's assignments.")).finally(() => prisma.$disconnect());
