"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { uploadPdfToOneDrive } from "@/lib/onedrive";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";

interface Pdf {
  _id: string;
  fileName: string;
  size: number;
  mimeType?: string;
  createdAt?: string;
}

export default function PdfTable() {
  const [pdfs, setPdfs] = useState<Pdf[]>([]);
  const [loading, setLoading] = useState(true);

  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkUploading, setBulkUploading] = useState(false);

  useEffect(() => {
    loadPdfs();
  }, []);

  async function loadPdfs() {
    try {
      const response = await fetch("/api/pdfs");
      const data = await response.json();
      setPdfs(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  }

  async function deletePdf(id: string) {
    const pdf = pdfs.find((p) => p._id === id);
    const toastId = toast.loading("Deleting...");

    try {
      const response = await fetch(`/api/pdfs/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      setPdfs((prev) => prev.filter((p) => p._id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== id));

      toast.success("Deleted successfully", {
        id: toastId,
        description: pdf?.fileName,
      });
    } catch (error) {
      console.error(error);

      toast.error("Delete failed", {
        id: toastId,
        description: pdf?.fileName,
      });
    }
  }

  async function deleteSelected() {
    setBulkUploading(true);
    const toastId = toast.loading("Deleting selected PDFs...");

    try {
      await Promise.all(
        selectedIds.map(async (id) => {
          await fetch(`/api/pdfs/${id}`, {
            method: "DELETE",
          });
        })
      );

      setPdfs((prev) =>
        prev.filter((p) => !selectedIds.includes(p._id))
      );

      setSelectedIds([]);

      toast.success("Selected PDFs deleted", {
        id: toastId,
      });
    } catch (error) {
      console.error(error);

      toast.error("Bulk delete failed", {
        id: toastId,
      });
    } finally {
      setBulkUploading(false);
    }
  }

  async function downloadToOneDrive(pdf: Pdf) {
    const toastId = toast.loading("Preparing upload to OneDrive...");

    try {
      setDownloadingId(pdf._id);

      const response = await fetch(`/api/pdfs/${pdf._id}`);

      if (!response.ok) {
        throw new Error("Failed to load PDF.");
      }

      const buffer = await response.arrayBuffer();

      const result = await uploadPdfToOneDrive(
        pdf.fileName,
        buffer,
        "application/pdf"
      );

      if (!result) return;

      toast.success("Uploaded to OneDrive successfully!", {
        id: toastId,
        description: pdf.fileName,
        action: result.webUrl
          ? {
              label: "Open",
              onClick: () => window.open(result.webUrl, "_blank"),
            }
          : undefined,
      });
    } catch (error) {
      console.error(error);

      toast.error("Upload failed. Please try again.", {
        id: toastId,
        description: pdf.fileName,
      });
    } finally {
      setDownloadingId(null);
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border p-10 text-center">
        Loading PDFs...
      </div>
    );
  }

  return (
    <div className="rounded-xl border overflow-hidden p-4">

      <div className="flex justify-between mb-4 items-center">
        <div className="text-sm text-muted-foreground">
          {selectedIds.length} selected
        </div>

        <div className="flex gap-2">
          <Button
            disabled={selectedIds.length === 0 || bulkUploading}
            onClick={deleteSelected}
            variant="destructive"
          >
            Delete Selected
          </Button>

          <Button
            disabled={selectedIds.length === 0 || bulkUploading}
            onClick={async () => {
              setBulkUploading(true);

              try {
                await Promise.all(
                  selectedIds.map((id) =>
                    fetch(`/api/pdfs/${id}`, {
                      method: "DELETE",
                    })
                  )
                );

                setPdfs((prev) =>
                  prev.filter((p) => !selectedIds.includes(p._id))
                );

                setSelectedIds([]);
                toast.success("Deleted selected PDFs");
              } finally {
                setBulkUploading(false);
              }
            }}
          >
            Bulk Delete
          </Button>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <input
                type="checkbox"
                checked={
                  selectedIds.length === pdfs.length &&
                  pdfs.length > 0
                }
                onChange={() => {
                  if (selectedIds.length === pdfs.length) {
                    setSelectedIds([]);
                  } else {
                    setSelectedIds(pdfs.map((p) => p._id));
                  }
                }}
              />
            </TableHead>

            <TableHead>File Name</TableHead>
            <TableHead>Size</TableHead>
            <TableHead>Uploaded</TableHead>
            <TableHead className="text-right">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {pdfs.length === 0 && (
            <TableRow>
              <TableCell colSpan={5}>
                No PDFs uploaded yet.
              </TableCell>
            </TableRow>
          )}

          {pdfs.map((pdf) => (
            <TableRow key={pdf._id}>
              <TableCell>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(pdf._id)}
                  onChange={() => toggleSelect(pdf._id)}
                />
              </TableCell>

              <TableCell>{pdf.fileName}</TableCell>

              <TableCell>
                {(pdf.size / 1024).toFixed(2)} KB
              </TableCell>

              <TableCell>
                {pdf.createdAt
                  ? new Date(pdf.createdAt).toLocaleDateString()
                  : "-"}
              </TableCell>

              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      window.open(`/api/pdfs/${pdf._id}`, "_blank")
                    }
                  >
                    View
                  </Button>

                  <Button
                    size="sm"
                    disabled={downloadingId === pdf._id}
                    onClick={() => downloadToOneDrive(pdf)}
                  >
                    {downloadingId === pdf._id
                      ? "Uploading..."
                      : "To OneDrive"}
                  </Button>

                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deletePdf(pdf._id)}
                  >
                    Delete
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}