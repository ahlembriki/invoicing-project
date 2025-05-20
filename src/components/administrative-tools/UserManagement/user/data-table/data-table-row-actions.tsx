import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { DotsHorizontalIcon } from '@radix-ui/react-icons';
import { Row } from '@tanstack/react-table';
import { Settings2, ShieldCheck, ShieldMinus, Telescope, Trash2 } from 'lucide-react';
import { useUserManager } from '../hooks/useUserManager';
import { useUserActions } from './action-context';
import { User } from '@/types';
import { useTranslation } from 'react-i18next';
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { toast } from 'sonner';

interface DataTableRowActionsProps {
  row: Row<User>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const user = row.original;
  const { t: tCommon } = useTranslation('common');
  const { openUpdateUserSheet,openInspectUserSheet,openUserProfileDialog, openActivateUserDialog, openDeactivateUserDialog ,openDeleteUserDialog} =
    useUserActions();

  const userManager = useUserManager();

  const targetUser = () => {
    userManager.setUser(user);
    userManager.set('password', undefined);
    userManager.set('confirmPassword', undefined);
  };
  const hasModifyPermission = useHasPermissions([PERMISSIONS.USER_UPDATE]);
  const hasDeletePermission = useHasPermissions([PERMISSIONS.USER_DELETE]);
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
        <DropdownMenuItem onClick={() => {
          targetUser();
          openUserProfileDialog()
          //openInspectUserSheet();
        }}>
          <Telescope className="h-5 w-5 mr-2" />
          {tCommon('commands.inspect')}
        </DropdownMenuItem>
        {/* Modify */}
        <DropdownMenuItem
          onClick={() => {
            if (!hasModifyPermission) {
              toast.error(tCommon('403.insufficient_permissions'));
              return;
            }
            targetUser();
            openUpdateUserSheet();
          }}>
          <Settings2 className="h-5 w-5 mr-2" />
          {tCommon('commands.modify')}
        </DropdownMenuItem>
        {/* Delete */}
        <DropdownMenuItem
          onClick={() => {
            if (!hasDeletePermission) {
              toast.error(tCommon('403.insufficient_permissions'));
              return;
            }
            targetUser();
            openDeleteUserDialog();
          }}
        >
          <Trash2 className="h-5 w-5 mr-2" />  {tCommon('commands.delete')}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {/* Activate/Deactivate */}
        {user.isActive ? (
          <DropdownMenuItem
            onClick={() => {
              if (!hasModifyPermission) {
                toast.error(tCommon('403.insufficient_permissions'));
                return;
              }
              targetUser();
              openDeactivateUserDialog();
            }}>
            <ShieldMinus className="h-5 w-5 mr-2" /> {tCommon('commands.deactivate')}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onClick={() => {
              if (!hasModifyPermission) {
                toast.error(tCommon('403.insufficient_permissions'));
                return;
              }
              targetUser();
              openActivateUserDialog();
            }}>
            <ShieldCheck className="h-5 w-5 mr-2" /> {tCommon('commands.activate')}
          </DropdownMenuItem>
        )}

        {/*<DropdownMenuItem
          onClick={() => {
            targetRole();
            openDuplicateRoleDialog();
          }}
        >
          <CopyIcon className="h-5 w-5 mr-2" /> Duplicate
        </DropdownMenuItem>
 */}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
