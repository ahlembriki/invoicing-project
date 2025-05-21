import { BankAccount } from '@/types';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuLabel,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuItem
} from '@/components/ui/dropdown-menu';
import { DotsHorizontalIcon } from '@radix-ui/react-icons';
import { Row } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';
import { useActivityManager } from '../hooks/useActivityManager';
import { useActivityActions } from './ActionDialogContext';
import { Settings2, Trash2 } from 'lucide-react';
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { toast } from 'sonner';

interface DataTableRowActionsProps {
  row: Row<BankAccount>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const activity = row.original;
  const { t: tCommon } = useTranslation('common');
  const activityManager = useActivityManager();
  const { openUpdateDialog, openDeleteDialog } = useActivityActions();
   const hasModifyPermission = useHasPermissions([PERMISSIONS.ACTIVITY_UPDATE]);
    const hasDeletePermission = useHasPermissions([PERMISSIONS.ACTIVITY_DELETE]);
  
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
            activityManager.setActivity(activity);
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
            activityManager.setActivity(activity);
            openDeleteDialog();
          }}>
          <Trash2 className="h-5 w-5 mr-2" /> {tCommon('commands.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
