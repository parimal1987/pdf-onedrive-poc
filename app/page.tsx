import UploadPdf from "@/components/upload-pdf";
import PdfTable from "@/components/pdf-table";
import MicrosoftLogin from "@/components/microsoft-login";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-7xl py-10 px-6">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-bold">
              PDF Repository
            </h1>
            <p className="text-muted-foreground mt-2">
              Upload PDFs and download them to your
              OneDrive.
            </p>
          </div>
          <MicrosoftLogin />
        </div>
        <div className="space-y-8">
          <UploadPdf />
          <PdfTable />
        </div>
      </div>
    </main>
  );
}