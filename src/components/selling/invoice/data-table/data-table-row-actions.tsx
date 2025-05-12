import { useRouter } from 'next/router';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuLabel,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { DotsHorizontalIcon } from '@radix-ui/react-icons';
import { Row } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';
import { Copy, Download, Settings2, Telescope, Trash2 } from 'lucide-react';
import { useInvoiceManager } from '../hooks/useInvoiceManager';
import { useInvoiceActions } from './ActionsContext';
import { Invoice, INVOICE_STATUS } from '@/types/invoices/selling-invoice';
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { toast } from 'sonner';
import { has } from 'lodash';

interface DataTableRowActionsProps {
  row: Row<Invoice>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const invoice = row.original;
  const { t: tCommon } = useTranslation('common');
  const router = useRouter();
  const invoiceManager = useInvoiceManager();
  const { openDeleteDialog, openDownloadDialog, openDuplicateDialog } = useInvoiceActions();

  const targetInvoice = () => {
    invoiceManager.set('id', invoice?.id);
    invoiceManager.set('sequential', invoice?.sequential);
  };
  const hasModifyPermission = useHasPermissions([PERMISSIONS.SELLING_INVOICE_UPDATE]);
  const hasDuplicatePermission = useHasPermissions([PERMISSIONS.SELLING_INVOICE_CREATE,PERMISSIONS.SELLING_INVOICE_UPDATE]);
  const hasDeletePermission = useHasPermissions([PERMISSIONS.SELLING_INVOICE_DELETE]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex h-8 w-8 p-0 data-[state=open]:bg-muted">
          <DotsHorizontalIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-[160px]">
        <DropdownMenuLabel className="text-center">{tCommon('commands.actions')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {/* Inspect */}
        <DropdownMenuItem onClick={() => router.push(`/selling/invoice/${invoice.id}/view`)}>
          <Telescope className="h-5 w-5 mr-2" /> {tCommon('commands.inspect')}
        </DropdownMenuItem>
        {/* Print */}
        <DropdownMenuItem
          onClick={() => {
            targetInvoice();
            openDownloadDialog?.();
          }}>
          <Download className="h-5 w-5 mr-2" /> {tCommon('commands.download')}
        </DropdownMenuItem>
        {/* Duplicate */}
        <DropdownMenuItem
          onClick={() => {
            if (!hasDuplicatePermission) {
              toast.error(tCommon('403.insufficient_permissions'));
              return;
            }
            targetInvoice();
            openDuplicateDialog?.();
          }}>
          <Copy className="h-5 w-5 mr-2" /> {tCommon('commands.duplicate')}
        </DropdownMenuItem>
        {/* Modify */}
        {
          (invoice.status===INVOICE_STATUS.Draft
            || invoice.status===INVOICE_STATUS.Validated
          )&&(
            <DropdownMenuItem onClick={() => {
              if (!hasModifyPermission) {
                toast.error(tCommon('403.insufficient_permissions'));
                return;
              }
              router.push(`/selling/invoice/${invoice.id}/edit`)}
              }>
          <Settings2 className="h-5 w-5 mr-2" /> {tCommon('commands.modify')}
        </DropdownMenuItem>
          )
        }
        
        {/* Delete */}
        {
          (invoice.status!==INVOICE_STATUS.Paid
            && invoice.status!==INVOICE_STATUS.PartiallyPaid
          )&&(
        <DropdownMenuItem
          onClick={() => {
            if (!hasDeletePermission) {
              toast.error(tCommon('403.insufficient_permissions'));
              return;
            }
            targetInvoice();
            openDeleteDialog?.();
          }}>
          <Trash2 className="h-5 w-5 mr-2" /> {tCommon('commands.delete')}
        </DropdownMenuItem>
          )
        }
      </DropdownMenuContent>            

    </DropdownMenu>
  );
}
