import { useRouter } from 'next/router';
import { QUOTATION_STATUS, Quotation } from '@/types/quotations/selling-quotation';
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
import { Copy, Download, FileCheck, Settings2, Telescope, Trash2 } from 'lucide-react';
import { useQuotationManager } from '../hooks/useQuotationManager';
import { useQuotationActions } from './ActionsContext';
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { toast } from 'sonner';

interface DataTableRowActionsProps {
  row: Row<Quotation>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const quotation = row.original;
  const { t: tCommon } = useTranslation('common');
  const router = useRouter();
  const quotationManager = useQuotationManager();
  const { openDeleteDialog, openDownloadDialog, openDuplicateDialog, openInvoiceDialog } =
    useQuotationActions();

  const targetQuotation = () => {
    quotationManager.set('id', quotation?.id);
    quotationManager.set('sequential', quotation?.sequential);
    quotationManager.set('status', quotation?.status);
  };
    const hasModifyPermission = useHasPermissions([PERMISSIONS.SELLING_QUOTATION_UPDATE]);
    const hasDuplicatePermission = useHasPermissions([PERMISSIONS.SELLING_QUOTATION_CREATE,PERMISSIONS.SELLING_QUOTATION_UPDATE]);
    const hasDeletePermission = useHasPermissions([PERMISSIONS.SELLING_QUOTATION_DELETE]);
    const hasInvoicePermission = useHasPermissions([
      PERMISSIONS.SELLING_INVOICE_CREATE,
      PERMISSIONS.SELLING_INVOICE_UPDATE,
      PERMISSIONS.SELLING_QUOTATION_UPDATE]);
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
        <DropdownMenuItem onClick={() => router.push(`/selling/quotation/${quotation.id}/view`)}>
          <Telescope className="h-5 w-5 mr-2" /> {tCommon('commands.inspect')}
        </DropdownMenuItem>
        {/* Print */}
        <DropdownMenuItem
          onClick={() => {
            targetQuotation();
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
            targetQuotation();
            openDuplicateDialog?.();
          }}>
          <Copy className="h-5 w-5 mr-2" /> {tCommon('commands.duplicate')}
        </DropdownMenuItem>
          {/* Modify */}
        {(quotation.status == QUOTATION_STATUS.Draft ||
          quotation.status == QUOTATION_STATUS.Validated) 
          && (
            <DropdownMenuItem onClick={() => {
              if (!hasModifyPermission) {
                toast.error(tCommon('403.insufficient_permissions'));
                return;
              }
              router.push(`/selling/quotation/${quotation.id}/edit`)}
              }>
            <Settings2 className="h-5 w-5 mr-2" /> {tCommon('commands.modify')}
          </DropdownMenuItem>
        )}
        {/* To Invoice */}
        {(quotation.status == QUOTATION_STATUS.Accepted ||
          quotation.status == QUOTATION_STATUS.Invoiced) && (
          <DropdownMenuItem
            onClick={() => {
              if (!hasInvoicePermission) {
                toast.error(tCommon('403.insufficient_permissions'));
                return;
              }
              targetQuotation();
              openInvoiceDialog?.();
            }}>
            <FileCheck className="h-5 w-5 mr-2" /> {tCommon('commands.to_invoice')}
          </DropdownMenuItem>
        )}
        {/* Delete */}
        {quotation.status != QUOTATION_STATUS.Sent && (
          <DropdownMenuItem
            onClick={() => {
              if (!hasDeletePermission) {
                toast.error(tCommon('403.insufficient_permissions'));
                return;
              }
              targetQuotation();
              openDeleteDialog?.();
            }}>
            <Trash2 className="h-5 w-5 mr-2" /> {tCommon('commands.delete')}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
