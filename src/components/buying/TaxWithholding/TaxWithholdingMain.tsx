import React from 'react';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '@/hooks/other/useDebounce';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from './data-table/data-table';
import { getInvoiceColumns } from './data-table/columns';
import { useInvoiceManager } from '../invoice/hooks/useInvoiceManager';
import { InvoiceActionsContext } from '../invoice/data-table/ActionsContext';
import { TaxWithholdingDeleteDialog } from './dialogs/TaxWithholdingDeleteDialog';
import { getErrorMessage } from '@/utils/errors';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

interface InvoiceMainProps {
  className?: string;
}

export const InvoiceMain: React.FC<InvoiceMainProps> = ({ className }) => {
  const router = useRouter();
  const { t: tCommon } = useTranslation('common');
  const { t: tInvoicing } = useTranslation('invoicing');
  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    setRoutes([
      { title: tCommon('menu.buying') },
      { title: tCommon('submenu.withholding') }
    ]);
  }, [router.locale]);

  const invoiceManager = useInvoiceManager();

  const [page, setPage] = React.useState(1);
  const { value: debouncedPage, loading: paging } = useDebounce<number>(page, 500);

  const [size, setSize] = React.useState(5);
  const { value: debouncedSize, loading: resizing } = useDebounce<number>(size, 500);

  const [sortDetails, setSortDetails] = React.useState({ order: true, sortKey: 'id' });
  const { value: debouncedSortDetails, loading: sorting } = useDebounce<typeof sortDetails>(
    sortDetails,
    500
  );

  const [searchTerm, setSearchTerm] = React.useState('');
  const { value: debouncedSearchTerm, loading: searching } = useDebounce<string>(searchTerm, 500);

  const [deleteDialog, setDeleteDialog] = React.useState(false);
  const [duplicateDialog, setDuplicateDialog] = React.useState(false);
  // const [downloadDialog, setDownloadDialog] = React.useState(false);

  const {
    isPending: isFetchPending,
    error,
    data: invoicesResp,
    refetch: refetchInvoices
  } = useQuery({
    queryKey: [
      'invoices',
      debouncedPage,
      debouncedSize,
      debouncedSortDetails.order,
      debouncedSortDetails.sortKey,
      debouncedSearchTerm
    ],
    queryFn: () =>
      api.buyingInvoice.findWithholdingPaginated(
        debouncedPage,
        debouncedSize,
        debouncedSortDetails.order ? 'ASC' : 'DESC',
        debouncedSortDetails.sortKey,
        debouncedSearchTerm,
        [ 'currency','taxWithholding']
      )
  });

  const invoices = React.useMemo(() => {
    return invoicesResp?.data || [];
  }, [invoicesResp]);


  // New mutation for deleting/disabling tax withholding
  const { mutate: deleteTaxWithholding } = useMutation({
    mutationFn: (id: number) => api.buyingInvoice.deleteTaxWithholding(id),
    onSuccess: () => {
      toast.success(tInvoicing('withholding.action_remove_success'));
      setDeleteDialog(false);
      refetchInvoices();
    },
    onError: (error: AxiosError<any>) => {
         toast.error(
           getErrorMessage({
             error,
             namespace: 'invoicing',
             fallbackKey: 'withholding.action_remove_failure',
             t: tInvoicing
           })
         );
       }
  });
  
  const context = {
    //dialogs
    openDeleteDialog: () => setDeleteDialog(true),
    openDuplicateDialog: () => setDuplicateDialog(true),
    //   openDownloadDialog: () => setDownloadDialog(true),
    //search, filtering, sorting & paging
    searchTerm,
    setSearchTerm,
    page,
    totalPageCount: invoicesResp?.meta.pageCount || 1,
    setPage,
    size,
    setSize,
    order: sortDetails.order,
    sortKey: sortDetails.sortKey,
    setSortDetails: (order: boolean, sortKey: string) => setSortDetails({ order, sortKey })
  };

  const isPending = isFetchPending || paging || resizing || searching || sorting;
  if (error) return 'An error has occurred: ' + error.message;
  return (
    <>
        <TaxWithholdingDeleteDialog
          sequential={invoiceManager.sequential}
          className="w-full"
          open={deleteDialog}
          deleteTaxWithholding={() => {
          if (invoiceManager.id) {
          deleteTaxWithholding(invoiceManager.id);
          }
          }}
          isDeletionPending={isPending}
          onClose={() => setDeleteDialog(false)}
        />
      <InvoiceActionsContext.Provider value={context}>
        <Card className={className}>
          <CardHeader>
            <CardTitle>{tInvoicing('withholding.singular')}</CardTitle>
            <CardDescription>{tInvoicing('withholding.card_description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              className="my-5 flex flex-col flex-1 overflow-hidden p-1"
              containerClassName="overflow-auto"
              data={invoices}
              columns={getInvoiceColumns(tInvoicing, router)}
              isPending={isPending}
            />
          </CardContent>
        </Card>
      </InvoiceActionsContext.Provider>
    </>
  );
};
