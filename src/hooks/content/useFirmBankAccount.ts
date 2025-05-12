import React from 'react';
import { api } from '@/api';
import { useQuery } from '@tanstack/react-query';

const useFirmBankAccount = (enabled: boolean = true,firmId?:number) => {
  const { isPending: isFetchFirmBankAccountsPending, data: firmBankAccountsResp } = useQuery({
    queryKey: ['firm-bank-accounts', firmId],
    queryFn: () => api.firmBankAccount.find(firmId),
    enabled
  });

  const firmBankAccounts = React.useMemo(() => {
    if (!firmBankAccountsResp) return [];
    return firmBankAccountsResp;
  }, [firmBankAccountsResp]);

  return {
    firmBankAccounts,
    isFetchFirmBankAccountsPending
  };
};

export default useFirmBankAccount;
