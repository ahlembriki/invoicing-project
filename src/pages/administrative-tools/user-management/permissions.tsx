import PermissionMain from '@/components/administrative-tools/UserManagement/permission/PermissionMain';
import UserManagementSettings from '@/components/administrative-tools/UserManagementSettings';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';
import React from 'react';

export default function Page() {
  return (
      <UserManagementSettings>
            <ProtectedRoute requiredPermissions={[PERMISSIONS.PERMISSION_READ]}>

        <PermissionMain />
        </ProtectedRoute>

      </UserManagementSettings>
  );
}
