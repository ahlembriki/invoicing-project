import { useRouter } from 'next/router';
import { BuyingInvoice } from '@/types/invoices/buying-invoice';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuLabel,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { DotsHorizontalIcon } from '@radix-ui/react-icons';
import { Row } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';
import { Download, Settings2, Trash2 } from 'lucide-react';
import { useInvoiceManager } from '@/components/buying/invoice/hooks/useInvoiceManager';
import { useInvoiceActions } from '@/components/buying/invoice/data-table/ActionsContext';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/api';
import { getErrorMessage } from '@/utils/errors';
import { toast } from 'sonner';
import { downloadPDF } from '@/utils/downloadPDF';
import { createRoot } from 'react-dom/client';
import WithholdingTemplate from 'C:/Users/MSI/Desktop/PFE/invoicing-sys-pfe/invoicing-sys/src/components/buying/TaxWithholding/WithholdingTemplate';

interface DataTableRowActionsProps {
  row: Row<BuyingInvoice>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const invoice = row.original;

  // Derive withholding meta data from the invoice.
  // Adjust the property name if your data structure is different.
  const { t: tCommon } = useTranslation('common');
  const { t: tInvoicing } = useTranslation('invoicing');
  const router = useRouter();
  const invoiceManager = useInvoiceManager();
  const { openDownloadDialog, openDuplicateDialog } = useInvoiceActions();

  const targetInvoice = () => {
    invoiceManager.set('id', invoice.id);
    invoiceManager.set('sequential', invoice.sequential);
  };

  const { mutate: downloadInvoice } = useMutation({
    mutationFn: (data: { id: number }) => api.buyingInvoice.download(data.id),
    onSuccess: () => {
      toast.success(tInvoicing('invoice.action_download_success'));
    },
    onError: (error) => {
      toast.error(getErrorMessage('invoicing', error, tInvoicing('invoice.action_download_failure')));
    }
  });

  // New mutation for deleting tax withholding
  const { mutate: deleteTaxWithholding } = useMutation({
    mutationFn: (id: number) => api.buyingInvoice.deleteTaxWithholding(id),
    onSuccess: () => {
      toast.success(tInvoicing('withholding.delete.success'));
      router.reload();
    },
    onError: (error) => {
      toast.error(getErrorMessage('invoicing', error, tInvoicing('withholding.delete.failure')));
    }
  });

  const handleDeleteWithholding = () => {
    if (invoice.id) {
      deleteTaxWithholding(invoice.id);
    }
  };

  const handleDownload = async () => {
    const container = document.createElement('div');
    container.id = 'withholding-template-container';
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    document.body.appendChild(container);

    const root = createRoot(container);

    root.render(
      <WithholdingTemplate
        retentionDate={invoice.date}
        payerTaxId={invoice.firmId}
        payerName={invoice.interlocutor?.name}
        beneficiaryName="Zedney-Creative"
        beneficiaryTaxId="123456789"
        beneficiaryAddress="Tunis, Tunisia"
        totalRetained={invoice.totalRetained}
        periodStart={invoice.date}
        periodEnd={invoice.dueDate}
      />
    );

    setTimeout(async () => {
      try {
        await downloadPDF('withholding-template');
      } catch (error) {
        toast.error('Failed to download PDF');
      } finally {
        root.unmount();
        container.remove();
      }
    }, 500);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex h-8 w-8 p-0 data-[state=open]:bg-muted">
          <DotsHorizontalIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-[160px]">
        <DropdownMenuLabel className="text-center">
          {tCommon('commands.actions')}
        </DropdownMenuLabel>

        <DropdownMenuItem onClick={handleDownload}>
          <Download className="h-5 w-5 mr-2" /> {tCommon('commands.download')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push('/buying/invoice/' + invoice.id)}>
          <Settings2 className="h-5 w-5 mr-2" /> {tCommon('commands.modify')}
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => {
            targetInvoice();
            handleDeleteWithholding();
          }}
        >
          <Trash2 className="h-5 w-5 mr-2" /> {tCommon('commands.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
