import React from 'react';
import { QuotationCreateForm } from '@/components/selling/quotation/QuotationCreateForm';
import { useSearchParams } from 'next/navigation';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  const params = useSearchParams();
  const firmId = params.get('firmId') || undefined;
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
           <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_QUOTATION_CREATE, PERMISSIONS.SELLING_QUOTATION_READ]}>
      
      <QuotationCreateForm firmId={firmId} />
      </ProtectedRoute>
    </div>
  );
}
