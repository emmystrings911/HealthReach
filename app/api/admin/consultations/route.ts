import { NextResponse } from "next/server";

import {
  getConsultations,
} from "@/app/services/consultation.service";

export async function GET() {
  const data =
    await getConsultations();

  return NextResponse.json(data);
}