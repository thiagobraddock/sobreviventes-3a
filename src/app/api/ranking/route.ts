import { NextResponse } from "next/server";
import { getRanking } from "@/lib/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year");
  const year = yearParam ? Number(yearParam) : new Date().getFullYear();

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    return NextResponse.json({ error: "Ano invalido" }, { status: 400 });
  }

  try {
    const ranking = await getRanking(year);
    return NextResponse.json(ranking);
  } catch (error) {
    console.error("Failed to fetch ranking:", error);
    return NextResponse.json(
      { error: "Failed to fetch ranking" },
      { status: 500 }
    );
  }
}
