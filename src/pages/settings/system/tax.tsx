import React from 'react';
import { SystemSettings } from '@/components/settings/SystemSettings';
import TaxMain from '@/components/settings/Tax/TaxMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <SystemSettings>
            <ProtectedRoute requiredPermissions={[PERMISSIONS.TAX_READ]}> 
            <TaxMain />
            </ProtectedRoute> 
    </SystemSettings>
  );
}
