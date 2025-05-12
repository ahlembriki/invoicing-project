import React from 'react';
import { useRouter } from 'next/router';
import { InvoiceUpdateForm } from '@/components/selling/invoice/InvoiceUpdateForm';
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
          <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_INVOICE_UPDATE, PERMISSIONS.SELLING_INVOICE_READ]}>
      <InvoiceUpdateForm invoiceId={id} editQuery={mode==='edit'}/>
      </ProtectedRoute>
        ):(
          <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_INVOICE_READ]}>
      <InvoiceUpdateForm invoiceId={id} editQuery={mode==='edit'}/>
      </ProtectedRoute>
        )
      }
    </div>
  );
}
