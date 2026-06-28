import { NextResponse } from "next/server";
import { createDirectUpload, muxConfigured } from "@/lib/mux";

export async function POST() {
  if (!muxConfigured()) {
    return NextResponse.json(
      { error: "Mux is not configured. Add MUX_TOKEN_ID and MUX_TOKEN_SECRET to .env.local, or use “Add from URL”." },
      { status: 503 },
    );
  }
  try {
    return NextResponse.json(await createDirectUpload());
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
