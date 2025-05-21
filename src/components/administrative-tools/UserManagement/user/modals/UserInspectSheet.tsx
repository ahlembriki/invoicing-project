
import { User } from 'lucide-react';
import { useSheet } from '@/components/common/Sheets';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/common/Spinner';
import { UserForm } from '../forms/UserForm';
import { useRoles } from '@/hooks/content/useRoles';
import { useTranslation } from 'react-i18next';

export const useUserInspectSheet = () => {
  const { t: tCommon } = useTranslation('common');
  const { t: tSettings } = useTranslation('settings');
  const { roles, isFetchRolesPending } = useRoles();
  const {
    SheetFragment: inspectUserSheet,
    openSheet: openInspectUserSheet,
    closeSheet: closeInspectUserSheet
  } = useSheet({
    title: (
      <div className="flex items-center gap-2">
        <User />
        {tSettings('users.inspect')}
      </div>
    ),
    description: tSettings('users.hints.inspect_dialog_hint'),
    children: (
      <div>
        <UserForm className="my-4" roles={roles} forceShowPasswordInputs={false} edit={false} />
      </div>
    ),
    className: 'min-w-[25vw]',
  });

  return {
    inspectUserSheet,
    openInspectUserSheet,
    closeInspectUserSheet
  };
};
