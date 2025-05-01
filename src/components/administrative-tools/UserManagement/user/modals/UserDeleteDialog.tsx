import { useDialog } from '@/components/common/Dialogs';
import { Spinner } from '@/components/common/Spinner';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

interface UserDeleteDialogProps {
  userFullname?: string;
  deleteUser?: () => void;
  isDeactivationPending?: boolean;
  resetUser?: () => void;
}

export const useDeleteUserDialog = ({
  userFullname,
  deleteUser,
  isDeactivationPending,
  resetUser
}: UserDeleteDialogProps) => {
  const { t: tCommon } = useTranslation('common');
  const { t: tSettings } = useTranslation('settings');
  const {
    DialogFragment: deleteUserDialog,
    openDialog: openDeleteUserDialog,
    closeDialog: closeDeleteUserDialog
  } = useDialog({
    title: (
      <div className="leading-normal">
        {tSettings('users.delete')} <span className="font-light">{userFullname}</span> ?
      </div>
    ),
    description: tSettings('users.hints.delete_dialog_hint'),
    children: (
      <div>
        <div className="flex gap-2 justify-end">
          <Button
            onClick={() => {
              deleteUser?.();
              closeDeleteUserDialog();
            }}>
            {tCommon('commands.delete')}
            <Spinner show={isDeactivationPending} />
          </Button>
          <Button
            variant={'secondary'}
            onClick={() => {
              closeDeleteUserDialog();
            }}>
            {tCommon('commands.cancel')}
          </Button>
        </div>
      </div>
    ),
    className: 'w-[500px]',
    onToggle: resetUser
  });

  return {
    deleteUserDialog,
    openDeleteUserDialog,
    closeDeleteUserDialog
  };
};
