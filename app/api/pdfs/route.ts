import { NextRequest, NextResponse } from "next/server";

import Pdf from "@/models/Pdf";
import { connectDB } from "@/lib/mongodb";

export async function GET() {
  await connectDB();

  const pdfs = await Pdf.find(
    {},
    {
      file: 0,
    },
  ).sort({
    createdAt: -1,
  });

  return NextResponse.json(pdfs);
}

export async function POST(req: NextRequest) {
  await connectDB();

  const formData = await req.formData();

  const file = formData.get("file") as File;

  if (!file) {
    return NextResponse.json(
      {
        message: "No file uploaded",
      },
      {
        status: 400,
      },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  console.log({
    name: file.name,
    size: file.size,
    type: file.type,
    bufferSize: buffer.length,
  });
  const pdf = await Pdf.create({
    fileName: file.name,
    size: file.size,
    mimeType: file.type,
    file: buffer,
  });
  console.log(pdf);

  return NextResponse.json({
    success: true,
    id: pdf._id,
  });
}
