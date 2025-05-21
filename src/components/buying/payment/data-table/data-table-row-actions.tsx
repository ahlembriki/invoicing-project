import { useRouter } from 'next/router';
import { BuyingInvoice } from '@/types/invoices/buying-invoice';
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
import { Download, Settings2, Telescope, Trash2 } from 'lucide-react';
import { usePaymentActions } from './ActionsContext';
import { usePaymentManager } from '../hooks/usePaymentManager';
import { BuyingPayment } from '@/types/payments/buying-payment';
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { toast } from 'sonner';
import { has } from 'lodash';

interface DataTableRowActionsProps {
  row: Row<BuyingPayment>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const payment = row.original;
  const { t: tCommon } = useTranslation('common');
  const router = useRouter();
  const paymentManager = usePaymentManager();
  const { openDeleteDialog, openDownloadDialog } = usePaymentActions();

  const targetInvoice = () => {
    paymentManager.set('id', payment?.id);
  };
  const hasModifyPermission = useHasPermissions([PERMISSIONS.BUYING_PAYMENT_UPDATE]);
  const hasDeletePermission = useHasPermissions([PERMISSIONS.BUYING_PAYMENT_DELETE]);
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
        <DropdownMenuItem onClick={() => router.push(`/buying/payment/${payment.id}/view`)}>
          <Telescope className="h-5 w-5 mr-2" /> {tCommon('commands.inspect')}
        </DropdownMenuItem>
        {/* Print */}
        <DropdownMenuItem
          onClick={() => {
            targetInvoice();
            openDownloadDialog();
          }}>
          <Download className="h-5 w-5 mr-2" /> {tCommon('commands.download')}
        </DropdownMenuItem>
        {/* Modify */}
        <DropdownMenuItem onClick={() => {
           if (!hasModifyPermission) {
            toast.error(tCommon('403.insufficient_permissions'));
            return;
          }
          router.push(`/buying/payment/${payment.id}/edit`)
          }}>
          <Settings2 className="h-5 w-5 mr-2" /> {tCommon('commands.modify')}
        </DropdownMenuItem>
        {/* Delete */}
        <DropdownMenuItem
          onClick={() => {
            if (!hasDeletePermission) {
              toast.error(tCommon('403.insufficient_permissions'));
              return;
            }
            targetInvoice();
            openDeleteDialog();
          }}>
          <Trash2 className="h-5 w-5 mr-2" /> {tCommon('commands.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
