import { BankAccount } from '@/types';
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
import { Settings2, Trash2 } from 'lucide-react';
import { useTaxWithholdingManager } from '../hooks/useTaxWithholdingManager';
import { useTaxWithholdingActions } from './ActionDialogContext';
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { toast } from 'sonner';

interface DataTableRowActionsProps {
  row: Row<BankAccount>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const tax = row.original;
  const { t: tCommon } = useTranslation('common');
  const taxManager = useTaxWithholdingManager();
  const { openUpdateDialog, openDeleteDialog } = useTaxWithholdingActions();
  const hasModifyPermission = useHasPermissions([PERMISSIONS.TAX_WITHHOLDING_UPDATE]);
  const hasDeletePermission = useHasPermissions([PERMISSIONS.TAX_WITHHOLDING_DELETE]);
  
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
        {/* Modify */}
        <DropdownMenuItem
          onClick={() => {
            if (!hasModifyPermission) {
              toast.error(tCommon('403.insufficient_permissions'));
              return;
            }
            taxManager.setTax(tax);
            openUpdateDialog();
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
            taxManager.setTax(tax);
            openDeleteDialog();
          }}>
          <Trash2 className="h-5 w-5 mr-2" /> {tCommon('commands.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
