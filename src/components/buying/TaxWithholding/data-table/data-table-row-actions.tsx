import { useRouter } from 'next/router';
import { BuyingInvoice, UpdateBuyingInvoiceDto } from '@/types/invoices/buying-invoice';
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

interface DataTableRowActionsProps {
  row: Row<BuyingInvoice>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const invoice = row.original;
  const { t: tCommon } = useTranslation('common');
  const { t: tInvoicing } = useTranslation('invoicing');
  const router = useRouter();
  const invoiceManager = useInvoiceManager();
  const { openDeleteDialog, openDownloadDialog,} = useInvoiceActions();

  const targetInvoice = () => {
    invoiceManager.set('id', invoice.id);
    invoiceManager.set('sequential', invoice.sequential);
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

        <DropdownMenuItem
          onClick={() => {
            targetInvoice();
            //invoice?.id && downloadInvoice({ id: invoice.id });
          }}
        >
          <Download className="h-5 w-5 mr-2" /> {tCommon('commands.download')}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => router.push('/buying/invoice/' + invoice.id)}>
          <Settings2 className="h-5 w-5 mr-2" /> {tCommon('commands.modify')}
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => {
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
