import React from 'react';
import { SystemSettings } from '@/components/settings/SystemSettings';
import { DefaultConditionMain } from '@/components/settings/DefaultCondition/DefaultConditionMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <SystemSettings>
       <ProtectedRoute requiredPermissions={[PERMISSIONS.DEFAULT_CONDITION_READ]}> 
       <DefaultConditionMain /> 
       </ProtectedRoute> 
    </SystemSettings>
  );
}
