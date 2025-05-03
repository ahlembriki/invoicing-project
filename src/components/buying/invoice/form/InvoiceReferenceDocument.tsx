import { Label } from '@/components/ui/label';
import { useTranslation } from 'react-i18next';
import { useInvoiceManager } from '../hooks/useInvoiceManager';
import { cn } from '@/lib/utils';
import React, { useRef } from 'react';
import { UneditableInput } from '@/components/ui/uneditable/uneditable-input';
import FileInput from '@/components/ui/file-input';

interface InvoiceReferenceDocumentProps {
  edit?: boolean;
  className?: string;
  loading?: boolean;
}
export const InvoiceReferenceDocument = ({ edit=true,className, loading }: InvoiceReferenceDocumentProps) => {
  const [fileRemoved, setFileRemoved] = React.useState(false);

  const { t: tInvoicing } = useTranslation('invoicing');
  const invoiceManager = useInvoiceManager();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (file:File) => {

      invoiceManager.set('referenceDoc', { upload: { filename: file.name }, file });
      invoiceManager.set('referenceDocFile', file);
   
  };

  const handleRemoveFile = () => {

    invoiceManager.set('referenceDoc', undefined);
    invoiceManager.set('referenceDocFile', null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Determine which file name to display: either the freshly uploaded file or the existing upload from the API.
  const fileName = invoiceManager.referenceDoc?.filename;
  return (
    <div className={cn(className)}>
      <Label>
        {tInvoicing('invoice.attributes.reference_doc')} (*)
      </Label>
      {edit ? (
        <>
         {fileName ? (
        <div className="flex items-center gap-2  px-3 py-2 border rounded">
          <span>{fileName}</span>
          <button onClick={handleRemoveFile} className="text-red-500 hover:text-red-700">
            ×
          </button>
        </div>
      ) : null}

      {fileRemoved || !fileName ?(
            <FileInput onFileChange={handleFileChange} />

      ):null}</>) 
      : <UneditableInput value={fileName} />
      }

     
    </div>
  );
  
};
