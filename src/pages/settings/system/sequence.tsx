import React from 'react';
import { SystemSettings } from '@/components/settings/SystemSettings';
import { SequentialMain } from '@/components/settings/Sequentials/SequentialMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <SystemSettings>
      <ProtectedRoute requiredPermissions={[PERMISSIONS.SEQUENTIAL_READ]}> 
        <SequentialMain />
      </ProtectedRoute> 
    </SystemSettings>
  );
}
