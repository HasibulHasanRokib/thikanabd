// scripts/import-postal-data.js
import { PrismaClient } from "@prisma/client";
import XLSX from "xlsx";
import path from "path";

const prisma = new PrismaClient();

async function importPostalData() {
  try {
    console.log("Starting postal data import...");

    // Read the Excel file
    const filePath = path.join(__dirname, "../public/file/bdaddress.xlsx");
    const workbook = XLSX.readFile(filePath);

    // Object to track unique entities and avoid duplicates
    const uniqueData = {
      divisions: new Map(),
      districts: new Map(),
      upazillas: new Map(),
    };

    // Process each sheet (division)
    for (const sheetName of workbook.SheetNames) {
      console.log(`\nProcessing division: ${sheetName}`);

      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet, {
        header: ["district", "upazilla", "postOffice", "postCode"],
      });

      // Skip header row
      const rows = data.slice(1);

      // Get or create division
      const divisionName = sheetName.toLowerCase().trim();
      let division = uniqueData.divisions.get(divisionName);
      if (!division) {
        division = await prisma.division.upsert({
          where: { name: divisionName },
          update: {},
          create: { name: divisionName },
        });
        uniqueData.divisions.set(divisionName, division);
        console.log(`Created division: ${divisionName}`);
      }

      for (const row of rows) {
        const districtName = row.district?.toLowerCase().trim();
        const upazillaName = row.upazilla?.toLowerCase().trim();
        const postOfficeName = row.postOffice?.toLowerCase().trim();
        const postCode = row.postCode?.toString().trim();
        if (!districtName || !upazillaName || !postOfficeName || !postCode) {
          console.log("Skipping invalid row:", row);
          continue;
        }

        try {
          // Get or create district
          const districtKey = `${districtName}-${division.id}`;
          let district = uniqueData.districts.get(districtKey);
          if (!district) {
            district = await prisma.district.upsert({
              where: {
                name_divisionId: {
                  name: districtName,
                  divisionId: division.id,
                },
              },
              update: {},
              create: {
                name: districtName,
                divisionId: division.id,
              },
            });
            uniqueData.districts.set(districtKey, district);
          }

          // Get or create upazilla
          const upazillaKey = `${upazillaName}-${district.id}`;
          let upazilla = uniqueData.upazillas.get(upazillaKey);
          if (!upazilla) {
            upazilla = await prisma.upazilla.upsert({
              where: {
                name_districtId: {
                  name: upazillaName,
                  districtId: district.id,
                },
              },
              update: {},
              create: {
                name: upazillaName,
                districtId: district.id,
              },
            });
            uniqueData.upazillas.set(upazillaKey, upazilla);
          }

          // Create post office
          await prisma.postOffice.upsert({
            where: {
              name_upazillaId: {
                name: postOfficeName,
                upazillaId: upazilla.id,
              },
            },
            update: {
              postCode: postCode.toString(),
            },
            create: {
              name: postOfficeName,
              postCode: postCode.toString(),
              upazillaId: upazilla.id,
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
    const upazillaCount = await prisma.upazilla.count();
    const postOfficeCount = await prisma.postOffice.count();

    console.log("\n📊 Import Summary:");
    console.log(`Divisions: ${divisionCount}`);
    console.log(`Districts: ${districtCount}`);
    console.log(`Upazillas: ${upazillaCount}`);
    console.log(`Post Offices: ${postOfficeCount}`);
  } catch (error) {
    console.error("❌ Error importing postal data:", error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the import
importPostalData();
