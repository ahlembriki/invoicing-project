import { useRouter } from 'next/router';
import { Interlocutor } from '@/types';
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
import { useInterlocutorManager } from '../hooks/useInterlocutorManager';
import { useInterlocutorActions } from './ActionsContext';
import { ArrowUp, Settings2, Telescope, Trash2, Unlink } from 'lucide-react';
import useInterlocutor from '@/hooks/content/useInterlocutor';
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { toast } from 'sonner';

interface DataTableRowActionsProps {
  row: Row<Interlocutor>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const interlocutor = row.original;
  const { t: tCommon } = useTranslation('common');
  const router = useRouter();
  const interlocutorManager = useInterlocutorManager();
  const { openUpdateDialog, openDeleteDialog, openPromoteDialog, openDisassociateDialog, firmId } =
    useInterlocutorActions();
  const isMain = interlocutor.firmsToInterlocutor?.find(
    (entry) => entry.firmId == firmId && entry.isMain
  )?.isMain;

  const targetInterlocutor = () => {
    interlocutorManager.set('id', interlocutor.id);
    interlocutorManager.set('name', interlocutor.name);
    interlocutorManager.set('surname', interlocutor.surname);
  };
  let interlocutorForfirms
  if(interlocutor.id){
     interlocutorForfirms = useInterlocutor(interlocutor.id)
  }
  const hasModifyPermission = useHasPermissions([PERMISSIONS.INTERLOCUTOR_UPDATE]);
  const hasDeletePermission = useHasPermissions([PERMISSIONS.INTERLOCUTOR_DELETE]);
  //const hasPromotePermission = useHasPermissions([PERMISSIONS.INTERLOCUTOR_PROMOTE]);
  const hasUnassociatePermission = useHasPermissions([PERMISSIONS.INTERLOCUTOR_UNASSOCIATE]);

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
        <DropdownMenuItem onClick={() => router.push(`/contacts/interlocutor/${interlocutor.id}/general-details`)}>
          <Telescope className="h-5 w-5 mr-2" /> {tCommon('commands.inspect')}
        </DropdownMenuItem>
        {firmId && (
          <DropdownMenuItem
            onClick={() => {
              if (!hasModifyPermission) {
                toast.error(tCommon('403.insufficient_permissions'));
                return;
              }
              interlocutorManager.setInterlocutor(interlocutor, firmId);
              openUpdateDialog?.();
            }}>
            <Settings2 className="h-5 w-5 mr-2" /> {tCommon('commands.modify')}
          </DropdownMenuItem>
        )}
        {firmId && !isMain && (
          <DropdownMenuItem
            onClick={() => {
              if (!hasModifyPermission) {
                toast.error(tCommon('403.insufficient_permissions'));
                return;
              }
              targetInterlocutor();
              openPromoteDialog?.();
            }}>
            <ArrowUp className="h-5 w-5 mr-2" /> {tCommon('commands.promote')}
          </DropdownMenuItem>
        )}
        {firmId && !isMain &&  interlocutorForfirms?.interlocutor?.firmsToInterlocutor?.length!==
        1&& (
          <DropdownMenuItem
            onClick={() => {
              if (!hasUnassociatePermission) {
                toast.error(tCommon('403.insufficient_permissions'));
                return;
              }
              targetInterlocutor();
              openDisassociateDialog?.();
            }}>
            <Unlink className="h-5 w-5 mr-2" /> {tCommon('commands.unassociate')}
          </DropdownMenuItem>
        )}
        {!isMain && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                if (!hasDeletePermission) {
                  toast.error(tCommon('403.insufficient_permissions'));
                  return;
                }
                targetInterlocutor();
                openDeleteDialog?.();
              }}>
              <Trash2 className="h-5 w-5 mr-2" /> {tCommon('commands.delete')}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
