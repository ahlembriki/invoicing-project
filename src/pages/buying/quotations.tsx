import React from 'react';
import { QuotationMain } from '@/components/buying/quotation/QuotationMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function BuyingQuotationsPage() {
  return (
    <div className="flex-1 flex flex-col overflow-auto  no-scrollbar p-8">
      <ProtectedRoute requiredPermissions={[PERMISSIONS.BUYING_QUOTATION_READ]}>
        <QuotationMain className="p-5 my-10" />
      </ProtectedRoute>
    </div>
  );
}
