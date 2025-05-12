import React from 'react';
import { InformationalSettings } from '@/components/settings/InformationalSettings';
import CabinetMain from '@/components/settings/Cabinet/CabinetMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <InformationalSettings>
                 <ProtectedRoute requiredPermissions={[PERMISSIONS.CABINET_READ]}>
      
      <CabinetMain />
      </ProtectedRoute>
    </InformationalSettings>
  );
}
