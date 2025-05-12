import React from 'react';
import { QuotationMain } from '@/components/selling/quotation/QuotationMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function QuotationsPage() {
  return (
    <div className="flex-1 flex flex-col overflow-auto p-8">
      <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_QUOTATION_READ]}>
        <QuotationMain className="p-5 my-10" />
      </ProtectedRoute>    </div>
  );
}
