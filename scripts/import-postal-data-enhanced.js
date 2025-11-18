// scripts/import-postal-data-enhanced.js
import { PrismaClient } from "@prisma/client";
import XLSX from "xlsx";
import path from "path";
import { fileURLToPath } from "url";

// Fix for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

class PostalDataImporter {
  constructor() {
    this.stats = {
      divisions: 0,
      districts: 0,
      upazillas: 0,
      postOffices: 0,
      errors: 0,
    };

    this.uniqueData = {
      divisions: new Map(),
      districts: new Map(),
      upazillas: new Map(),
    };
  }

  async importData() {
    try {
      console.log("🚀 Starting Bangladesh Postal Data Import...\n");

      const filePath = path.join(__dirname, "../public/file/bdaddress.xlsx");
      console.log(`Looking for file at: ${filePath}`);

      const workbook = XLSX.readFile(filePath);
      console.log(
        `Found ${workbook.SheetNames.length} sheets: ${workbook.SheetNames.join(
          ", "
        )}`
      );

      // Clear existing data (optional - remove if you want to keep existing data)
      await this.clearExistingData();

      for (const sheetName of workbook.SheetNames) {
        await this.processDivision(sheetName, workbook);
      }

      await this.printFinalStats();
    } catch (error) {
      console.error("❌ Import failed:", error);
      this.stats.errors++;
    } finally {
      await prisma.$disconnect();
    }
  }

  async clearExistingData() {
    console.log("🧹 Clearing existing data...");
    await prisma.postOffice.deleteMany({});
    await prisma.upazilla.deleteMany({});
    await prisma.district.deleteMany({});
    await prisma.division.deleteMany({});
    console.log("✅ Existing data cleared");
  }

  async processDivision(sheetName, workbook) {
    console.log(`\n📂 Processing: ${sheetName}`);

    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, {
      header: ["district", "upazilla", "postOffice", "postCode"],
      defval: "",
    });

    console.log(`Found ${data.length} rows in sheet`);

    const rows = data.slice(1); // Skip header
    let divisionProcessed = 0;

    // Get or create division
    const division = await this.getOrCreateDivision(sheetName);

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      if (this.isValidRow(row)) {
        await this.processRow(row, division);
        divisionProcessed++;
      } else {
        console.log(`Skipping invalid row ${i + 1}:`, row);
      }

      // Progress indicator
      if ((i + 1) % 50 === 0) {
        process.stdout.write(`Processed ${i + 1}/${rows.length} rows\r`);
      }
    }

    console.log(`✅ ${sheetName}: ${divisionProcessed} post-offices processed`);
  }

  isValidRow(row) {
    const isValid =
      row.district && row.upazilla && row.postOffice && row.postCode;
    if (!isValid) {
      console.log("Invalid row detected:", {
        district: !!row.district,
        upazilla: !!row.upazilla,
        postOffice: !!row.postOffice,
        postCode: !!row.postCode,
        row: row,
      });
    }
    return isValid;
  }

  async getOrCreateDivision(name) {
    const cleanName = String(name).toLowerCase().trim();
    let division = this.uniqueData.divisions.get(cleanName);
    if (!division) {
      division = await prisma.division.upsert({
        where: { name: cleanName },
        update: {},
        create: { name: cleanName },
      });
      this.uniqueData.divisions.set(cleanName, division);
      this.stats.divisions++;
      console.log(`✅ Created division: ${cleanName}`);
    }
    return division;
  }

  async processRow(row, division) {
    try {
      // Clean the data
      const district = String(row.district).toLowerCase().trim();
      const upazilla = String(row.upazilla).toLowerCase().trim();
      const postOffice = String(row.postOffice).toLowerCase().trim();
      const postCode = String(row.postCode).trim().padStart(4, "0");

      // Get or create district
      const districtKey = `${district}-${division.id}`;
      let districtRecord = this.uniqueData.districts.get(districtKey);
      if (!districtRecord) {
        districtRecord = await prisma.district.upsert({
          where: {
            name_divisionId: {
              name: district,
              divisionId: division.id,
            },
          },
          update: {},
          create: {
            name: district,
            divisionId: division.id,
          },
        });
        this.uniqueData.districts.set(districtKey, districtRecord);
        this.stats.districts++;
      }

      // Get or create upazilla
      const upazillaKey = `${upazilla}-${districtRecord.id}`;
      let upazillaRecord = this.uniqueData.upazillas.get(upazillaKey);
      if (!upazillaRecord) {
        upazillaRecord = await prisma.upazilla.upsert({
          where: {
            name_districtId: {
              name: upazilla,
              districtId: districtRecord.id,
            },
          },
          update: {},
          create: {
            name: upazilla,
            districtId: districtRecord.id,
          },
        });
        this.uniqueData.upazillas.set(upazillaKey, upazillaRecord);
        this.stats.upazillas++;
      }

      // Create post office
      await prisma.postOffice.upsert({
        where: {
          name_upazillaId: {
            name: postOffice,
            upazillaId: upazillaRecord.id,
          },
        },
        update: {
          postCode: postCode,
        },
        create: {
          name: postOffice,
          postCode: postCode,
          upazillaId: upazillaRecord.id,
        },
      });

      this.stats.postOffices++;
    } catch (error) {
      console.error(`\n❌ Error processing row:`, row);
      console.error("Error details:", error.message);
      this.stats.errors++;
    }
  }

  async printFinalStats() {
    console.log("\n\n🎉 Import Completed!");
    console.log("=".repeat(40));
    console.log(`📊 Final Statistics:`);
    console.log(`├── Divisions: ${this.stats.divisions}`);
    console.log(`├── Districts: ${this.stats.districts}`);
    console.log(`├── Upazillas: ${this.stats.upazillas}`);
    console.log(`├── Post Offices: ${this.stats.postOffices}`);
    console.log(`└── Errors: ${this.stats.errors}`);
    console.log("=".repeat(40));
  }
}

// Run the enhanced importer
async function main() {
  const importer = new PostalDataImporter();
  await importer.importData();
}

main().catch(console.error);
