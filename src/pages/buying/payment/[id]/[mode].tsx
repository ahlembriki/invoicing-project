import React from 'react';
import { useRouter } from 'next/router';
import { PaymentUpdateForm } from '@/components/buying/payment/PaymentUpdateForm';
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
          <ProtectedRoute requiredPermissions={[PERMISSIONS.BUYING_PAYMENT_UPDATE, PERMISSIONS.BUYING_PAYMENT_READ]}>
            <PaymentUpdateForm paymentId={id} editMode={mode==='edit'}/>
          </ProtectedRoute>
        ):(
          <ProtectedRoute requiredPermissions={[PERMISSIONS.BUYING_PAYMENT_READ]}>
            <PaymentUpdateForm paymentId={id} editMode={mode==='edit'}/>
          </ProtectedRoute>
        )
      }
    </div>
  );
}
