import React from 'react';
import { SystemSettings } from '@/components/settings/SystemSettings';
import PaymentConditionMain from '@/components/settings/PaymentCondition/PaymentConditionMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <SystemSettings>
      <ProtectedRoute requiredPermissions={[PERMISSIONS.PAYMENT_CONDITION_READ]}> 
      <PaymentConditionMain />
      </ProtectedRoute> 
    </SystemSettings>
  );
}
