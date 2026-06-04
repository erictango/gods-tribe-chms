import { Upload } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import ImportWizard from '@/components/ImportWizard';

export default function ImportPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        icon={<Upload size={22}/>}
        title="Import members"
        subtitle="Upload a spreadsheet — we&apos;ll clean phone numbers, detect duplicates, and never overwrite blindly."
      />
      <ImportWizard />
    </div>
  );
}
