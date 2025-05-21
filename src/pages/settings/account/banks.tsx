import React from 'react';
import { InformationalSettings } from '@/components/settings/InformationalSettings';
import { BankAccountMain } from '@/components/settings/BankAccount/BankAccountMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <InformationalSettings>
           <ProtectedRoute requiredPermissions={[PERMISSIONS.BANK_ACCOUNT_READ]}>
      
      <BankAccountMain />
      </ProtectedRoute>
    </InformationalSettings>
  );
}
