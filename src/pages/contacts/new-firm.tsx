import React from 'react';
import { FirmCreateForm } from '@/components/contacts/firm/FirmCreateForm';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
           <ProtectedRoute requiredPermissions={[PERMISSIONS.FIRM_CREATE, PERMISSIONS.FIRM_READ]}>
      
      <FirmCreateForm className="mx-5 lg:mx-10" />
      </ProtectedRoute>
    </div>
  );
}
