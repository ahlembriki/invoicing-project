import React from 'react';
import { QuotationUpdateForm } from '@/components/selling/quotation/QuotationUpdateForm';
import { useRouter } from 'next/router';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  const router = useRouter();
  const id = router.query.id as string;
  const mode = router.query.mode as string;
  
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
       {
          mode==='edit' ? (
            <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_QUOTATION_UPDATE, PERMISSIONS.SELLING_QUOTATION_READ]}>
              <QuotationUpdateForm quotationId={id} editQuery={mode==='edit'} />
            </ProtectedRoute>
          ):(
            <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_QUOTATION_READ]}>
              <QuotationUpdateForm quotationId={id} editQuery={mode==='edit'} />
            </ProtectedRoute>
          )
        }
    </div>
  );
}
