import React from 'react';
import {InvoiceMain} from '@/components/buying/TaxWithholding/TaxWithholdingMain';

export default function Page() {
  return (
    <div className="flex-1 flex flex-col overflow-auto  no-scrollbar p-8">
    <InvoiceMain className="p-5 my-10"/>
    </div>
  );
}
