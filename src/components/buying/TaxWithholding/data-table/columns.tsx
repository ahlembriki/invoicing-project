/* eslint-disable prettier/prettier */
import { ColumnDef } from '@tanstack/react-table';
import { DataTableRowActions } from './data-table-row-actions';
import { DataTableColumnHeader } from './data-table-column-header';
import { transformDate, transformDateTime } from '@/utils/date.utils';

import { NextRouter } from 'next/router';
import { INVOICE_FILTER_ATTRIBUTES } from '@/constants/invoice.filter-attributes';
import { BuyingInvoice } from '@/types/invoices/buying-invoice';

// Function to get the columns for the invoice data table
export const getInvoiceColumns = (
  t: Function, // Translation function
  router: NextRouter, // Next.js router
): ColumnDef<BuyingInvoice>[] => {
  const translationNamespace = 'invoicing';
  // eslint-disable-next-line prettier/prettier

  // Helper function for translations
  const translate = (value: string, namespace: string = '') => {
    return t(value, { ns: namespace || translationNamespace });
  };




  // Array of column definitions for the withholdinginfo data table
  const columns: ColumnDef<BuyingInvoice>[] = [
    {
      accessorKey: 'number',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={translate('invoice.attributes.number')}
          attribute={INVOICE_FILTER_ATTRIBUTES.SEQUENTIAL}
        />
      ),
      cell: ({ row }) => <div>{row.original.sequential}</div>,
      enableSorting: true,
      enableHiding: true
    },
    {
      accessorKey: 'withholding type',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={translate('Withholding Type')}
          attribute={INVOICE_FILTER_ATTRIBUTES.TAX_WITHHOLOLDING_LABEL}
        />
      ),
      cell: ({ row }) => (
        <div>
          {row.original.taxWithholding?.label || ''}
        </div>


      ),
      enableSorting: true,
      enableHiding: true

    },

    {
      accessorKey: 'rate',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={translate('Withholding Rate')}
        />
      ),
      cell: ({ row }) => (
        <div>
          {row.original.taxWithholding?.rate?.toFixed(2)}
          {row.original.taxWithholding?.rate && '%'}

        </div>

      ),
      enableSorting: true,
      enableHiding: true

    },

    {
      accessorKey: 'withholding',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={translate('Withholding Amount')}
          attribute={INVOICE_FILTER_ATTRIBUTES.TAX_WITHHOLDING}
        />
      ),
      cell: ({ row }) => (
        <div>
          {row.original?.taxWithholdingAmount?.toFixed(row.original?.currency?.digitAfterComma)}{' '}
          {row.original?.currency?.symbol}

        </div>

      ),
      enableSorting: true,
      enableHiding: true

    },


    {
      accessorKey: 'created_at',
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={translate('invoice.attributes.created_at')}
          attribute={INVOICE_FILTER_ATTRIBUTES.CREATEDAT}
        />
      ),
      cell: ({ row }) => <div>{transformDateTime(row.original?.createdAt || '')}</div>,
      enableSorting: true,
      enableHiding: true
    },
    /* {
       id: 'actions',
       cell: ({ row }) => (
         <div className="flex justify-end">
           <DataTableRowActions row={row} />
         </div>
       )
     }*/
  ];



  return columns;
};