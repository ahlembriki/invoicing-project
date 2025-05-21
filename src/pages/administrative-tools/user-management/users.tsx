import React from 'react';
import UserManagementSettings from '@/components/administrative-tools/UserManagementSettings';
import UserMain from '@/components/administrative-tools/UserManagement/user/UserMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
      <UserManagementSettings>
            <ProtectedRoute requiredPermissions={[PERMISSIONS.USER_READ]}>

        <UserMain />
        </ProtectedRoute>

      </UserManagementSettings>
  );
}
