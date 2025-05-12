import React from 'react';
import { InvoiceCreateForm } from '@/components/buying/invoice/InvoiceCreateForm';
import { useSearchParams } from 'next/navigation';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function BuyingInvoicePage() {
  const params = useSearchParams();
  const firmId = params.get('firmId') || undefined;
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
       <ProtectedRoute requiredPermissions={[PERMISSIONS.BUYING_INVOICE_CREATE, PERMISSIONS.BUYING_INVOICE_READ]}> 
         <InvoiceCreateForm firmId={firmId} /> 
       </ProtectedRoute> 
    </div>
  );
}
