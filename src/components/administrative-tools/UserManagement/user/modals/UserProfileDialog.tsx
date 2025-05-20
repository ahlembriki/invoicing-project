import { useDialog } from '@/components/common/Dialogs';
import { Spinner } from '@/components/common/Spinner';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { ProfilePage } from '../ProfilePage';

interface UserProfileDialogProps {
  userId?:number
}
export const UserProfileDialog = ({
  userId
}: UserProfileDialogProps) => {

  const {
    DialogFragment: userProfileDialog,
    openDialog: openUserProfileDialog,
    closeDialog: closeUserProfileDialog
  } = useDialog({
    children: <ProfilePage userId={userId} />,
    className: `
    sm:overflow-auto
      w-full max-w-7xl  // largeur maximale à ~1024px
      h-auto max-h-[90vh] // hauteur max à 90% de la hauteur viewport
      bg-slate-200 dark:bg-slate-950
      rounded-xl p-4 overflow-auto 
    `,
  });

  return {
    userProfileDialog,
    openUserProfileDialog,
    closeUserProfileDialog
  };
};
