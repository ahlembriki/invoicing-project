import React from 'react';
import { api } from '@/api';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectShimmer,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/common';
import { AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { fromSequentialObjectToString } from '@/utils/string.utils';
import { toast } from 'sonner';
import { getErrorMessage } from '@/utils/errors';
import { useRouter } from 'next/router';
;
import { useMutation } from '@tanstack/react-query';

import { PAYMENT_LIFECYCLE_ACTIONS } from '@/constants/payment.lifecycle';
import useCabinet from '@/hooks/content/useCabinet';
import { usePaymentActions } from '../data-table/ActionsContext';
import { PaymentDownloadDialog } from '../dialogs/PaymentDownloadDialog';
import { PaymentDeleteDialog } from '../dialogs/PaymentDeleteDialog';
import { usePaymentManager } from '../hooks/usePaymentManager';
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { AxiosError } from 'axios';

interface PaymentLifecycle {
  label: string;
  key: string;
  variant: 'default' | 'outline';
  icon: React.ReactNode;
  onClick?: () => void;
  loading: boolean;
  when: {
    membership: 'IN' | 'OUT';
  };
}

interface PaymentControlSectionProps {
  className?: string;
  isDataAltered?: boolean;

  handleSubmit?: () => void;

  reset: () => void;
  loading?: boolean;
  edit?: boolean;
  mobile?: boolean;

}

export const PaymentControlSection = ({
  className,
  isDataAltered,
  
  handleSubmit,
  
  reset,
  loading,
  edit = true,
  mobile = false, 

}: PaymentControlSectionProps) => {
  const router = useRouter();
  const { t: tInvoicing } = useTranslation('invoicing');
  const { t: tCommon } = useTranslation('common');


  const { cabinet, isFetchCabinetPending } = useCabinet();

  //download dialog
  const [downloadDialog, setDownloadDialog] = React.useState(false);
  const [deleteDialog, setDeleteDialog] = React.useState(false);


  //Remove Payment
  const { mutate: removePayment, isPending: isDeletePending } = useMutation({
    mutationFn: (id: number) => api.payment.remove(id),
    onSuccess: () => {
      toast.success(tInvoicing('payment.action_remove_success'));
      setDeleteDialog(false);
      router.push('/selling/payments');

    },
     onError: (error: AxiosError<any>) => {
             toast.error(
               getErrorMessage({
                 error,
                 namespace: 'invoicing',
                 fallbackKey: 'payment.action_remove_failure',
                 t: tInvoicing
               })
             );
           }
  });

    //Download Payment
    const { mutate: downloadPayment, isPending: isDownloadPending } = useMutation({
      mutationFn: (data: { id: number; template: string }) =>
        api.payment.download(data.id,cabinet?.id ||0 ,data.template),
      onSuccess: () => {
      toast.success(tInvoicing('payment.action_download_success'));
        setDownloadDialog(false);
      },
      onError: (error: AxiosError<any>) => {
           toast.error(
             getErrorMessage({
               error,
               namespace: 'invoicing',
               fallbackKey: 'payment.action_download_failure',
               t: tInvoicing
             })
           );
         }
    });
  const { openDeleteDialog, openDownloadDialog } = usePaymentActions();
    const paymentManager = usePaymentManager();
  

  const buttonsWithHandlers: PaymentLifecycle[] = [
    {
      ...PAYMENT_LIFECYCLE_ACTIONS.save,
      key: 'save',
      onClick: () => {
        handleSubmit && handleSubmit();
          
      },
      loading: false
    },
   
    {
        ...PAYMENT_LIFECYCLE_ACTIONS.download,
        key: 'download',
       onClick: () => setDownloadDialog(true),
       loading: false
     },
    {
        ...PAYMENT_LIFECYCLE_ACTIONS.modify,
        key: 'modify',
        onClick: async() => {
          if (!hasModifyPermission) {
            toast.error(tCommon('403.insufficient_permissions'));
            return;
          }
          reset()
        await router.push(`/selling/payment/${paymentManager.id}/edit`);
        },
        loading: false
      },
    {
      ...PAYMENT_LIFECYCLE_ACTIONS.delete,
      key: 'delete',
      onClick: () => {
      if (!hasDeletePermission) {
        toast.error(tCommon('403.insufficient_permissions'));
        return;
      }
        setDeleteDialog(true);
      },
      loading: false
    },
    {
      ...PAYMENT_LIFECYCLE_ACTIONS.reset,
      key: 'reset',
      onClick: () => {
        reset();
      },
      loading: false
    }
  ];

  const hasModifyPermission = useHasPermissions([PERMISSIONS.SELLING_PAYMENT_UPDATE]);
  const hasDeletePermission = useHasPermissions([PERMISSIONS.SELLING_PAYMENT_DELETE]);
    
      
  const shouldDisplayButton = (key: string): boolean => {
    switch (key) {
      case 'save' : return isDataAltered===undefined  ||  edit;
      case 'download' : return isDataAltered!==undefined ;
      case 'modify' : return isDataAltered!==undefined && !edit;
      case 'delete' : return isDataAltered!==undefined  ;
      case 'reset' : return isDataAltered===undefined || edit;
   
      default:
        return false;
    }
  };
  return (
    <>

       <PaymentDownloadDialog
                  id={paymentManager?.id || 0}
                  open={downloadDialog}
                  downloadPayment={(template: string) => {
                    paymentManager?.id && downloadPayment({ id: paymentManager?.id, template });
                  }}
                  isDownloadPending={isDownloadPending}
                  onClose={() => setDownloadDialog(false)}
            />
            <PaymentDeleteDialog
              id={paymentManager?.id}
              open={deleteDialog}
              deletePayment={() => {
                paymentManager?.id && removePayment(paymentManager?.id);
              }}
              isDeletionPending={isDeletePending}
              onClose={() => setDeleteDialog(false)}
            />
   <div className={cn(className, mobile ? 'p-2' : 'border-b')}>
           <div className="flex flex-col overflow-hidden border-b w-full gap-2 pb-5">
            {buttonsWithHandlers.map((lifecycle: PaymentLifecycle) => {
              const disabled = isDataAltered && ['save', 'reset'].includes(lifecycle.key);
              if(shouldDisplayButton(lifecycle.key))
                  return(
                  <Button
                  disabled={disabled}
                  variant={lifecycle.variant}
                  key={lifecycle.label}
                  className="flex items-center"
                  onClick={lifecycle.onClick}>
                  {lifecycle.icon}
                  <span className="mx-1">{tCommon(lifecycle.label)}</span>
                  <Spinner className="ml-2" size={'small'} show={lifecycle.loading} />
                </Button>)
                
              })}
        </div>
      </div>
        
           
    </>
  );
};
