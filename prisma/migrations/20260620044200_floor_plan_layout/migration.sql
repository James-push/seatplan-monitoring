-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Floor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "officeId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "planImageUrl" TEXT,
    "planWidth" INTEGER NOT NULL DEFAULT 1600,
    "planHeight" INTEGER NOT NULL DEFAULT 900,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Floor_officeId_fkey" FOREIGN KEY ("officeId") REFERENCES "Office" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Floor" ("createdAt", "id", "level", "name", "officeId", "sortOrder", "updatedAt") SELECT "createdAt", "id", "level", "name", "officeId", "sortOrder", "updatedAt" FROM "Floor";
DROP TABLE "Floor";
ALTER TABLE "new_Floor" RENAME TO "Floor";
CREATE INDEX "Floor_officeId_sortOrder_idx" ON "Floor"("officeId", "sortOrder");
CREATE UNIQUE INDEX "Floor_officeId_name_key" ON "Floor"("officeId", "name");
CREATE TABLE "new_Seat" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "seatCode" TEXT NOT NULL,
    "floorId" TEXT NOT NULL,
    "areaId" TEXT,
    "row" INTEGER NOT NULL,
    "column" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "posX" REAL,
    "posY" REAL,
    "mapWidth" REAL NOT NULL DEFAULT 5,
    "mapHeight" REAL NOT NULL DEFAULT 7,
    "rotation" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Seat_floorId_fkey" FOREIGN KEY ("floorId") REFERENCES "Floor" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Seat_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Seat" ("areaId", "column", "createdAt", "floorId", "id", "notes", "row", "seatCode", "status", "updatedAt") SELECT "areaId", "column", "createdAt", "floorId", "id", "notes", "row", "seatCode", "status", "updatedAt" FROM "Seat";
DROP TABLE "Seat";
ALTER TABLE "new_Seat" RENAME TO "Seat";
CREATE UNIQUE INDEX "Seat_seatCode_key" ON "Seat"("seatCode");
CREATE INDEX "Seat_floorId_areaId_status_idx" ON "Seat"("floorId", "areaId", "status");
CREATE UNIQUE INDEX "Seat_floorId_row_column_key" ON "Seat"("floorId", "row", "column");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
