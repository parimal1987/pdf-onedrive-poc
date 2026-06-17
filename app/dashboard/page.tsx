import UploadPdf from "@/components/upload-pdf";
import PdfTable from "@/components/pdf-table";
import MicrosoftLogin from "@/components/microsoft-login";

export default function Dashboard() {
  return (
    <main className="p-10 space-y-8">
      <MicrosoftLogin />
      <UploadPdf />
      <PdfTable />
    </main>
  );
}