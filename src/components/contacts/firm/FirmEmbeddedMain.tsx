import React from 'react';
import { useRouter } from 'next/router';
import { toast } from 'sonner';
import { useDebounce } from '@/hooks/other/useDebounce';
import { api } from '@/api';
import { getErrorMessage } from '@/utils/errors';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { DataTable } from './data-table/data-table';
import { CreateInterlocutorDto, UpdateInterlocutorDto } from '@/types';
import ContentSection from '@/components/common/ContentSection';
import { cn } from '@/lib/utils';
import { BreadcrumbRoute, useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import { useFirmManager } from './hooks/useFirmManager';
import { FirmActionsContext } from './data-table/ActionsContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getFirmColumns } from './data-table/columns';
import { init } from 'next/dist/compiled/webpack/webpack';


interface FirmEmbeddedMainProps {
  className?: string;
  interlocutorId?: number;
  routes?: BreadcrumbRoute[];
}

export const FirmEmbeddedMain: React.FC<FirmEmbeddedMainProps> = ({
  className,
  interlocutorId,
  routes
}) => {
  const router = useRouter();
  const { t: tCommon } = useTranslation('common');
  const { t: tContacts } = useTranslation('contacts');
    const { t: tCurrency } = useTranslation('currency');
  
  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    if (routes && interlocutorId) setRoutes([...routes, { title: tContacts('firm.plural') }]);
  }, [router.locale, interlocutorId]);

  const firmManager = useFirmManager();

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


  const {
    isPending: isFetchInitialPending,
    error: initialError,
    data: initialfirmsResp,
  } = useQuery({
    queryKey: [
      'initialFirms',
      debouncedPage,
      debouncedSize,
      debouncedSortDetails.order,
      debouncedSortDetails.sortKey,
      debouncedSearchTerm,
      interlocutorId
    ],
    queryFn: async () =>{
      return api.firm.findPaginated(
        debouncedPage,
        debouncedSize,
        debouncedSortDetails.order ? 'ASC' : 'DESC',
        debouncedSortDetails.sortKey,
        debouncedSearchTerm,
        interlocutorId
      ); 
  }});

  const initialFirms = React.useMemo(() => {
    console.log('initialfirmsResp', initialfirmsResp);
    return initialfirmsResp?.data || [];
  }, [initialfirmsResp]);



  const {
    isPending: isFetchPending,
    error,
    data: firmsResp,
  } = useQuery({
    queryKey: [
      'firms',
      debouncedPage,
      debouncedSize,
      debouncedSortDetails.order,
      debouncedSortDetails.sortKey,
      debouncedSearchTerm,
    ],
    queryFn: async () =>{
      const firms =await api.firm.findPaginated(
        debouncedPage,
        debouncedSize,
        debouncedSortDetails.order ? 'ASC' : 'DESC',
        debouncedSortDetails.sortKey,
        debouncedSearchTerm,
      );

      return firms.data.filter((firm) =>  initialFirms.map((firm) => firm.id).includes(firm.id));
     
  },
enabled: !!initialfirmsResp,});
  const firms = React.useMemo(() => {
    console.log('firmsResp', firmsResp);
    return firmsResp || [];
  }, [firmsResp]);

  const context = {
    openDeleteDialog: () => {},
    //search, filtering, sorting & paging
    searchTerm,
    setSearchTerm,
    page,
    totalPageCount: initialfirmsResp?.meta.pageCount || 1,
    setPage,
    size,
    setSize,
    order: sortDetails.order,
    sortKey: sortDetails.sortKey,
    setSortDetails: (order: boolean, sortKey: string) => setSortDetails({ order, sortKey })
  };
  

  

  const isPending =
    isFetchInitialPending ||
    isFetchPending ||
    paging ||
    resizing ||
    searching ||
    sorting;


  if (initialError) return 'An error has occurred: ' + initialError.message;
  if (error) return 'An error has occurred: ' + error.message;
 return (
    <ContentSection
      title={tContacts('interlocutor.singular')}
      desc={tContacts('interlocutor.card_description')}
      className="w-full"
      childrenClassName={cn('overflow-hidden', className)}>
      <>

        <FirmActionsContext.Provider value={context}>
          <DataTable
            className="flex flex-col flex-1 overflow-hidden p-1"
           // containerClassName="overflow-auto"
            data={firms}
            columns={getFirmColumns(tContacts, tCurrency,router)}
            isPending={isPending}
          />
        </FirmActionsContext.Provider>
      </>
    </ContentSection>
 );
}
