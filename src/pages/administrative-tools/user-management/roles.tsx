import RoleMain from '@/components/administrative-tools/UserManagement/role/RoleMain';
import UserManagementSettings from '@/components/administrative-tools/UserManagementSettings';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';
import React from 'react';

export default function Page() {
  return (
      <UserManagementSettings>
            <ProtectedRoute requiredPermissions={[PERMISSIONS.ROLE_READ]}>

        <RoleMain />
        </ProtectedRoute>

      </UserManagementSettings>
  );
}
