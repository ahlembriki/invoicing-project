import React from 'react';
import { SystemSettings } from '@/components/settings/SystemSettings';
import TaxWithholdingMain from '@/components/settings/TaxWithholding/TaxWithholdingMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <SystemSettings>
            <ProtectedRoute requiredPermissions={[PERMISSIONS.TAX_WITHHOLDING_READ]}> 
            <TaxWithholdingMain />
            </ProtectedRoute> 
    </SystemSettings>
  );
}
