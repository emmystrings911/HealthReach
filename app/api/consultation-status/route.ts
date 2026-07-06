import { NextResponse } from "next/server";

import {
  getConsultationById,
} from "@/app/services/consultation.service";

export async function POST(
  request: Request
) {
  try {
    const { id } =
      await request.json();

    const consultation =
      await getConsultationById(id);

    return NextResponse.json(
      consultation
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "Consultation not found",
      },
      { status: 404 }
    );
  }
}