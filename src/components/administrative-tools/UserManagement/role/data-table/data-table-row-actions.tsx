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
import { CopyIcon, Settings2, Telescope, Trash2 } from 'lucide-react';
import { useRoleActions } from './action-context';
import { useRoleManager } from '../hooks/useRoleManager';
import { Role } from '@/types';
import { useTranslation } from 'react-i18next';
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { toast } from 'sonner';
import { has } from 'lodash';

interface DataTableRowActionsProps {
  row: Row<Role>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const role = row.original;
  const { t: tCommon } = useTranslation('common');
  const { openUpdateRoleSheet,openInspectRoleSheet, openDeleteRoleDialog, openDuplicateRoleDialog } = useRoleActions();

  const roleManager = useRoleManager();

  const targetRole = () => {
    roleManager.setRole(role);
  };
 const hasModifyPermission = useHasPermissions([PERMISSIONS.ROLE_UPDATE]);
  const hasDeletePermission = useHasPermissions([PERMISSIONS.ROLE_DELETE]);
  const hasDuplicatePermission = useHasPermissions([PERMISSIONS.ROLE_CRETE, PERMISSIONS.ROLE_UPDATE]);
 
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex h-8 w-8 p-0 data-[state=open]:bg-muted">
          <DotsHorizontalIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-[160px]">
        <DropdownMenuLabel className="text-center">
          {tCommon('commands.actions')}{' '}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {/* Inspect */}
        <DropdownMenuItem onClick={() => {
          targetRole();
          openInspectRoleSheet();
        }}>
          <Telescope className="h-5 w-5 mr-2" /> {tCommon('commands.inspect')}
        </DropdownMenuItem>
        {/* Modify */}
        <DropdownMenuItem
          onClick={() => {
            if (!hasModifyPermission) {
              toast.error(tCommon('403.insufficient_permissions'));
              return;
            }
            targetRole();
            openUpdateRoleSheet();
          }}>
          <Settings2 className="h-5 w-5 mr-2" /> {tCommon('commands.modify')}
        </DropdownMenuItem>
        {/* Duplicate */}
        <DropdownMenuItem
          onClick={() => {
            if (!hasDuplicatePermission) {
              toast.error(tCommon('403.insufficient_permissions'));
              return;
            }
            targetRole();
            openDuplicateRoleDialog();
          }}>
          <CopyIcon className="h-5 w-5 mr-2" /> {tCommon('commands.duplicate')}
        </DropdownMenuItem>
        {/* Delete */}
        <DropdownMenuItem
          onClick={() => {
            if (!hasDeletePermission) {
              toast.error(tCommon('403.insufficient_permissions'));
              return;
            }
            targetRole();
            openDeleteRoleDialog();
          }}>
          <Trash2 className="h-5 w-5 mr-2" /> {tCommon('commands.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
