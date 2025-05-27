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
import { Download, Settings2, Telescope, Trash2 } from 'lucide-react';
import { useInvoiceManager } from '@/components/buying/invoice/hooks/useInvoiceManager';
import { useInvoiceActions } from '@/components/buying/invoice/data-table/ActionsContext';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/api';
import { getErrorMessage } from '@/utils/errors';
import { toast } from 'sonner';
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { AxiosError } from 'axios';

interface DataTableRowActionsProps {
  row: Row<BuyingInvoice>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const invoice = row.original;

  // Use translations for the UI commands.
  const { t: tCommon } = useTranslation('common');
  const { t: tInvoicing } = useTranslation('invoicing');
  const router = useRouter();
  const invoiceManager = useInvoiceManager();
  const { openDeleteDialog, openDownloadDialog,} = useInvoiceActions();

  const targetInvoice = () => {
    invoiceManager.set('id', invoice.id);
    invoiceManager.set('sequential', invoice.sequential);
  };

  const { mutate: downloadInvoice } = useMutation({
    mutationFn: (data: { id: number }) => api.buyingInvoice.download(data.id),
    onSuccess: () => {
      toast.success(tInvoicing('withholding.action_download_success'));
    },
   onError: (error: AxiosError<any>) => {
         toast.error(
           getErrorMessage({
             error,
             namespace: 'invoicing',
             fallbackKey: 'withholding.action_download_failure',
             t: tInvoicing
           })
         );
       }
  });

  // New mutation for deleting tax withholding
  const { mutate: deleteTaxWithholding } = useMutation({
    mutationFn: (id: number) => api.buyingInvoice.deleteTaxWithholding(id),
    onSuccess: () => {
      toast.success(tInvoicing('withholding.action_remove_success'));
      router.reload();
    },
   onError: (error: AxiosError<any>) => {
         toast.error(
           getErrorMessage({
             error,
             namespace: 'invoicing',
             fallbackKey: 'withholding.action_remove_failure',
             t: tInvoicing
           })
         );
       }
  });

  const handleDeleteWithholding = () => {
    if (invoice.id) {
      deleteTaxWithholding(invoice.id);
    }
  };

  // Handle download using SSR via a backend API route.
  const handleDownload = async () => {
    try {
      const response = await fetch('/api/withholding-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoice: {
            date: invoice.date,
            firmId: invoice.firmId,
            interlocutor: invoice.interlocutor,
            totalRetained: invoice.totalRetained,
            dueDate: invoice.dueDate
          }
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'withholding.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Failed to download PDF');
    }
  };
  const hasModifyPermission = useHasPermissions([PERMISSIONS.BUYING_INVOICE_UPDATE]);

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
         {/* Inspect */}
         <DropdownMenuItem onClick={() => router.push(`/buying/invoice/${invoice.id}/view`)}>
          <Telescope className="h-5 w-5 mr-2" /> {tCommon('commands.inspect')}
        </DropdownMenuItem>
        {/* Download */}
        <DropdownMenuItem onClick={handleDownload}>
          <Download className="h-5 w-5 mr-2" /> {tCommon('commands.download')}
        </DropdownMenuItem>
        {/* Modify */}
         <DropdownMenuItem onClick={() =>{
          if (!hasModifyPermission) {
            toast.error(tCommon('403.insufficient_permissions'));
            return;
          }
          router.push(`/buying/invoice/${invoice.id}/edit`)}
         } >
          <Settings2 className="h-5 w-5 mr-2" /> {tCommon('commands.modify')}
        </DropdownMenuItem>
        {/* Delete */}
        <DropdownMenuItem
          onClick={() => {
            if (!hasModifyPermission) {
              toast.error(tCommon('403.insufficient_permissions'));
              return;
            }
            targetInvoice();
            openDeleteDialog?.();

          }}
        >
          <Trash2 className="h-5 w-5 mr-2" /> {tCommon('commands.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
