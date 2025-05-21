import React from 'react';
import { FirmMain } from '@/components/contacts/firm/FirmMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <div className="flex-1 flex flex-col overflow-auto p-8">
           <ProtectedRoute requiredPermissions={[ PERMISSIONS.FIRM_READ]}>
      
      <FirmMain className="p-5 my-10" />
      </ProtectedRoute>
    </div>
  );
}
