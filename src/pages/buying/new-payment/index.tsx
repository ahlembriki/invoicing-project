import React from 'react';
import { PaymentCreateForm } from '@/components/buying/payment/PaymentCreateForm';
import { useSearchParams } from 'next/navigation';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  const params = useSearchParams();
  const firmId = params.get('firmId') || undefined;
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <ProtectedRoute requiredPermissions={[PERMISSIONS.BUYING_PAYMENT_CREATE, PERMISSIONS.BUYING_PAYMENT_READ]}>
        <PaymentCreateForm firmId={firmId} />
      </ProtectedRoute>
    </div>
  );
}
