import { BookUser } from 'lucide-react';
import { useSheet } from '@/components/common/Sheets';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/common/Spinner';
import { RoleForm } from '../RoleForm';
import { usePermissions } from '@/hooks/content/usePermissions';
import { useTranslation } from 'react-i18next';



export const useRoleInspectSheet = () => {
  const { t: tCommon } = useTranslation('common');
  const { t: tSettings } = useTranslation('settings');
  const { permissions, isFetchPermissionsPending } = usePermissions();
  const {
    SheetFragment: inspectRoleSheet,
    openSheet: openInspectRoleSheet,
    closeSheet: closeInspectRoleSheet
  } = useSheet({
    title: (
      <div className="flex items-center gap-2">
        <BookUser />
        {tSettings('roles.inspect')}
      </div>
    ),
    description: tSettings('roles.hints.inspect_dialog_hint'),
    children: (
      <div>
        <RoleForm className="my-4" permissions={permissions} edit={false}/>
      </div>
    ),
    className: 'min-w-[25vw]',
  });

  return {
    inspectRoleSheet,
    openInspectRoleSheet,
    closeInspectRoleSheet
  };
};
