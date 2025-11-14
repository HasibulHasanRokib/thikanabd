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
      thanas: 0,
      subOffices: 0,
      errors: 0,
    };

    this.uniqueData = {
      divisions: new Map(),
      districts: new Map(),
      thanas: new Map(),
    };
  }

  async importData() {
    try {
      console.log("🚀 Starting Bangladesh Postal Data Import...\n");

      const filePath = path.join(__dirname, "../public/file/address.xlsx");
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
    await prisma.subOffice.deleteMany({});
    await prisma.thana.deleteMany({});
    await prisma.district.deleteMany({});
    await prisma.division.deleteMany({});
    console.log("✅ Existing data cleared");
  }

  async processDivision(sheetName, workbook) {
    console.log(`\n📂 Processing: ${sheetName}`);

    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, {
      header: ["district", "thana", "subOffice", "postCode"],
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

    console.log(`✅ ${sheetName}: ${divisionProcessed} sub-offices processed`);
  }

  isValidRow(row) {
    const isValid = row.district && row.thana && row.subOffice && row.postCode;
    if (!isValid) {
      console.log("Invalid row detected:", {
        district: !!row.district,
        thana: !!row.thana,
        subOffice: !!row.subOffice,
        postCode: !!row.postCode,
        row: row,
      });
    }
    return isValid;
  }

  async getOrCreateDivision(name) {
    let division = this.uniqueData.divisions.get(name);
    if (!division) {
      division = await prisma.division.upsert({
        where: { name },
        update: {},
        create: { name },
      });
      this.uniqueData.divisions.set(name, division);
      this.stats.divisions++;
      console.log(`✅ Created division: ${name}`);
    }
    return division;
  }

  async processRow(row, division) {
    try {
      // Clean the data
      const district = String(row.district).trim();
      const thana = String(row.thana).trim();
      const subOffice = String(row.subOffice).trim();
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

      // Get or create thana
      const thanaKey = `${thana}-${districtRecord.id}`;
      let thanaRecord = this.uniqueData.thanas.get(thanaKey);
      if (!thanaRecord) {
        thanaRecord = await prisma.thana.upsert({
          where: {
            name_districtId: {
              name: thana,
              districtId: districtRecord.id,
            },
          },
          update: {},
          create: {
            name: thana,
            districtId: districtRecord.id,
          },
        });
        this.uniqueData.thanas.set(thanaKey, thanaRecord);
        this.stats.thanas++;
      }

      // Create sub office
      await prisma.subOffice.upsert({
        where: {
          name_thanaId: {
            name: subOffice,
            thanaId: thanaRecord.id,
          },
        },
        update: {
          postCode: postCode,
        },
        create: {
          name: subOffice,
          postCode: postCode,
          thanaId: thanaRecord.id,
        },
      });

      this.stats.subOffices++;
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
    console.log(`├── Thanas: ${this.stats.thanas}`);
    console.log(`├── Sub Offices: ${this.stats.subOffices}`);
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
