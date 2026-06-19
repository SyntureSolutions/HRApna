import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import LegacyJVData from "@/lib/db/models/payroll/LegacyJVData";

// POST: Upload Excel Data
export async function POST(req) {
  try {
    await dbConnect();

    const data = await req.json();
    const { month, year, rows } = data;

    if (!month || !year || !rows || !Array.isArray(rows)) {
      return NextResponse.json(
        { error: "Missing required fields (month, year, rows)" },
        { status: 400 }
      );
    }

    const operations = rows.map((row) => {
      // Find employee code, handling different possible header variations
      const empCode = row["EMP_CODE"] || row["Employee Code"] || row["Emp Code"] || row["Code"] || row["EMP CODE"];
      const empName = row["EMP_NAME"] || row["Employee Name"] || row["Emp Name"] || row["Name"] || row["EMP NAME"];

      if (!empCode) return null;

      return {
        updateOne: {
          filter: {
            month,
            year,
            employeeCode: String(empCode),
          },
          update: {
            $set: {
              month,
              year,
              employeeCode: String(empCode),
              employeeName: String(empName || ""),
              rawData: row,
            },
          },
          upsert: true,
        },
      };
    }).filter(Boolean);

    if (operations.length === 0) {
      return NextResponse.json(
        { error: "No valid employee rows found. Please ensure 'EMP_CODE' column exists." },
        { status: 400 }
      );
    }

    const result = await LegacyJVData.bulkWrite(operations);

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${result.upsertedCount + result.modifiedCount} records.`,
      result,
    });
  } catch (error) {
    console.error("Error importing legacy JV data:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// GET: Fetch JV Data
export async function GET(req) {
  try {
    await dbConnect();
    
    const url = new URL(req.url);
    const month = parseInt(url.searchParams.get("month"));
    const year = parseInt(url.searchParams.get("year"));

    if (!month || !year) {
      return NextResponse.json(
        { error: "Month and year are required" },
        { status: 400 }
      );
    }

    const token = req.cookies.get("authToken")?.value;
    let organizationId = null;
    if (token) {
      const jwt = require('jsonwebtoken');
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret_key_change_me");
        organizationId = decoded.organization;
      } catch (e) {
        console.error("JWT verification failed in legacy-jv:", e);
      }
    }

    const legacyData = await LegacyJVData.find({
      month,
      year,
      ...(organizationId ? { organizationId } : {})
    });

    return NextResponse.json({
      success: true,
      legacyData,
    });
  } catch (error) {
    console.error("Error fetching legacy JV data:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
