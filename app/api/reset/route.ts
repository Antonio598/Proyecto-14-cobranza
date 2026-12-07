import { NextResponse } from "next/server";
import { resetStore } from "@/lib/store";

export function POST() {
  resetStore();
  return NextResponse.json({ ok: true });
}
