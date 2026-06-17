import mongoose, { Schema } from "mongoose";

delete mongoose.models.Pdf;

const PdfSchema = new Schema(
  {
    fileName: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    file: {
      type: Buffer,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Pdf = mongoose.model(
  "Pdf",
  PdfSchema
);

export default Pdf;