import { NextResponse } from "next/server";
import Pdf from "@/models/Pdf";
import { connectDB } from "@/lib/mongodb";

export async function GET(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  },
) {
  const { id } = await params;

  await connectDB();

  const pdf = await Pdf.findById(id);

  if (!pdf) {
    return NextResponse.json({ message: "PDF not found" }, { status: 404 });
  }

  const fileBuffer = Buffer.from(pdf.file.buffer ?? pdf.file);

  return new Response(new Uint8Array(fileBuffer), {
    headers: {
      "Content-Type": pdf.mimeType,
      "Content-Disposition": `inline; filename="${pdf.fileName}"`,
    },
  });
}

export async function DELETE(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  const { id } = await params;

  await connectDB();

  const pdf = await Pdf.findById(id);

  if (!pdf) {
    return NextResponse.json(
      { message: "PDF not found" },
      { status: 404 }
    );
  }

  await Pdf.findByIdAndDelete(id);

  return NextResponse.json(
    {
      message: "PDF deleted successfully",
    },
    { status: 200 }
  );
}
