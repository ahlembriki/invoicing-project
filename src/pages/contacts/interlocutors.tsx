import React from 'react';
import { InterlocutorMain } from '@/components/contacts/interlocutor/InterlocutorMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden p-8">
           <ProtectedRoute requiredPermissions={[PERMISSIONS.INTERLOCUTOR_READ]}>
      
      <InterlocutorMain className="p-5 my-10" />
      </ProtectedRoute>
    </div>
  );
}
