import React from 'react';
import ActivityMain from '@/components/settings/Activity/ActivityMain';
import { SystemSettings } from '@/components/settings/SystemSettings';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <SystemSettings>
                 <ProtectedRoute requiredPermissions={[PERMISSIONS.ACTIVITY_READ]}>
      
      <ActivityMain />
      </ProtectedRoute>
    </SystemSettings>
  );
}
