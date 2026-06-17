"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function UploadPdf() {
  const inputRef =
    useRef<HTMLInputElement>(null);

  async function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file =
      e.target.files?.[0];

    if (!file) return;

    const formData =
      new FormData();

    formData.append(
      "file",
      file
    );

    await fetch("/api/pdfs", {
      method: "POST",
      body: formData,
    });

    window.location.reload();
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            Upload PDF
          </h2>
          <p className="text-muted-foreground text-sm">
            Upload a PDF to the repository.
          </p>
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={handleChange}
          />
          <Button
            onClick={() =>
              inputRef.current?.click()
            }
          >
            Upload PDF
          </Button>
        </div>
      </div>
    </Card>
  );
}