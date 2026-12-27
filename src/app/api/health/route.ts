import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    await query("SELECT 1");
    return NextResponse.json({
      status: "ok",
      service: "hostellme",
      portal: process.env.PORTAL || "all",
      database: "connected",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unavailable";
    return NextResponse.json({ status: "error", database: "unavailable", message }, { status: 503 });
  }
}
