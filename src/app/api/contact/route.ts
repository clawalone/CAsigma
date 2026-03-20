// This route is no longer needed — contact form sends directly to Web3Forms API.
// Kept as a stub for future use.

import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { message: "Contact form uses Web3Forms API directly. No server route needed." },
    { status: 200 }
  );
}
