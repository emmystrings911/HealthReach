import { NextResponse } from "next/server";

import {
  updateConsultationStatus,
} from "@/app/services/consultation.service";

export async function POST(
  request: Request
) {
  const { id, status } =
    await request.json();

  const result =
    await updateConsultationStatus(
      id,
      status
    );

  return NextResponse.json(result);
}