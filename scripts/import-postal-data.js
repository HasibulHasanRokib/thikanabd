// scripts/import-postal-data.js
import { PrismaClient } from "@prisma/client";
import XLSX from "xlsx";
import path from "path";

const prisma = new PrismaClient();

async function importPostalData() {
  try {
    console.log("Starting postal data import...");

    // Read the Excel file
    const filePath = path.join(__dirname, "../public/file/address.xlsx");
    const workbook = XLSX.readFile(filePath);

    // Object to track unique entities and avoid duplicates
    const uniqueData = {
      divisions: new Map(),
      districts: new Map(),
      thanas: new Map(),
    };

    // Process each sheet (division)
    for (const sheetName of workbook.SheetNames) {
      console.log(`\nProcessing division: ${sheetName}`);

      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet, {
        header: ["district", "thana", "subOffice", "postCode"],
      });

      // Skip header row
      const rows = data.slice(1);

      // Get or create division
      let division = uniqueData.divisions.get(sheetName);
      if (!division) {
        division = await prisma.division.upsert({
          where: { name: sheetName },
          update: {},
          create: { name: sheetName },
        });
        uniqueData.divisions.set(sheetName, division);
        console.log(`Created division: ${sheetName}`);
      }

      for (const row of rows) {
        if (!row.district || !row.thana || !row.subOffice || !row.postCode) {
          console.log("Skipping invalid row:", row);
          continue;
        }

        try {
          // Get or create district
          const districtKey = `${row.district}-${division.id}`;
          let district = uniqueData.districts.get(districtKey);
          if (!district) {
            district = await prisma.district.upsert({
              where: {
                name_divisionId: {
                  name: row.district,
                  divisionId: division.id,
                },
              },
              update: {},
              create: {
                name: row.district,
                divisionId: division.id,
              },
            });
            uniqueData.districts.set(districtKey, district);
          }

          // Get or create thana
          const thanaKey = `${row.thana}-${district.id}`;
          let thana = uniqueData.thanas.get(thanaKey);
          if (!thana) {
            thana = await prisma.thana.upsert({
              where: {
                name_districtId: {
                  name: row.thana,
                  districtId: district.id,
                },
              },
              update: {},
              create: {
                name: row.thana,
                districtId: district.id,
              },
            });
            uniqueData.thanas.set(thanaKey, thana);
          }

          // Create sub office
          await prisma.subOffice.upsert({
            where: {
              name_thanaId: {
                name: row.subOffice,
                thanaId: thana.id,
              },
            },
            update: {
              postCode: row.postCode.toString(),
            },
            create: {
              name: row.subOffice,
              postCode: row.postCode.toString(),
              thanaId: thana.id,
            },
          });
        } catch (error) {
          console.error("Error processing row:", row);
          console.error("Error details:", error);
        }
      }
    }

    console.log("\n✅ Postal data import completed successfully!");

    // Print summary
    const divisionCount = await prisma.division.count();
    const districtCount = await prisma.district.count();
    const thanaCount = await prisma.thana.count();
    const subOfficeCount = await prisma.subOffice.count();

    console.log("\n📊 Import Summary:");
    console.log(`Divisions: ${divisionCount}`);
    console.log(`Districts: ${districtCount}`);
    console.log(`Thanas: ${thanaCount}`);
    console.log(`Sub Offices: ${subOfficeCount}`);
  } catch (error) {
    console.error("❌ Error importing postal data:", error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the import
importPostalData();
