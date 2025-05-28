import React from 'react';
import { cn } from '@/lib/utils';
import { api } from '@/api';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { useMutation, useQuery } from '@tanstack/react-query';
import { getErrorMessage } from '@/utils/errors';
import _ from 'lodash';
import useCurrency from '@/hooks/content/useCurrency';
import { useTranslation } from 'react-i18next';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useRouter } from 'next/router';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import useInitializedState from '@/hooks/use-initialized-state';
import { usePaymentManager } from './hooks/usePaymentManager';
import { usePaymentInvoiceManager } from './hooks/usePaymentInvoiceManager';
import useFirmChoices from '@/hooks/content/useFirmChoice';
import { PaymentGeneralInformation } from './form/PaymentGeneralInformation';
import { PaymentInvoiceManagement } from './form/PaymentInvoiceManagement';
import { Textarea } from '@/components/ui/textarea';
import { PaymentFinancialInformation } from './form/PaymentFinancialInformation';
import { PaymentControlSection } from './form/PaymentControlSection';
import useCabinet from '@/hooks/content/useCabinet';
import { PaymentExtraOptions } from './form/PaymentExtraOptions';
import dinero from 'dinero.js';
import { createDineroAmountFromFloatWithDynamicCurrency } from '@/utils/money.utils';
import { BuyingPayment, BuyingPaymentInvoiceEntry, UpdateBuyingPaymentDto } from '@/types/payments/buying-payment';
import { useWarnOnLeave } from '../../../hooks/other/useWarnOnLeave';
import { LeaveWarningDialog } from '../../common/LeaveWarningDialog';
import { useMediaQuery } from '@/hooks/other/useMediaQuery';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AxiosError } from 'axios';

interface PaymentFormProps {
  className?: string;
  paymentId: string;
  editMode?:boolean

}

export const PaymentUpdateForm = ({ className, paymentId,editMode=true }: PaymentFormProps) => {
  const router = useRouter();
  const { t: tCommon } = useTranslation('common');
  const { t: tInvoicing } = useTranslation('invoicing');
  const { setRoutes } = useBreadcrumb();
  const paymentManager = usePaymentManager();
  const invoiceManager = usePaymentInvoiceManager();
 
    const isMd = useMediaQuery('(max-width: 1279px)'); 
  
  //Fetch options
  const {
    isPending: isFetchPending,
    data: paymentResp,
    refetch: refetchPayment
  } = useQuery({
    queryKey: ['invoice', paymentId],
    queryFn: () => api.buyingPayment.findOne(parseInt(paymentId))
  });


  const payment = React.useMemo(() => {
    return paymentResp || null;
  }, [paymentResp]);

  React.useEffect(() => {
    if (payment?.id)
      setRoutes([
        { title: tCommon('menu.buying')},
        { title: tInvoicing('payment.plural'), href: '/buying/payments' },
        { title: tInvoicing('payment.singular') + ' N° ' + payment?.id }
      ]);
  }, [router.locale, payment?.id]);

  // Fetch options
  const { currencies, isFetchCurrenciesPending } = useCurrency();
  const { cabinet, isFetchCabinetPending } = useCabinet();

  React.useEffect(() => {
    paymentManager.set('currencyId', cabinet?.currency?.id);
  }, [cabinet]);

  const { firms, isFetchFirmsPending } = useFirmChoices([
    'currency',
    'buyingInvoices',
    'buyingInvoices.currency'
  ]);
  const fetching =
    isFetchPending || isFetchFirmsPending || isFetchCurrenciesPending || isFetchCabinetPending;

  const setPaymentData = (data: Partial<BuyingPayment>) => {
    //invoice infos
    paymentManager.setPayment({ ...data, firm: firms.find((firm) => firm.id === data.firmId) });
    //invoice article infos
    data?.invoices &&
      data.currency &&
      invoiceManager.setInvoices(data?.invoices, data.currency, 'EDIT');
  };

  const { isDisabled, globalReset } = useInitializedState({
    data: payment || ({} as Partial<BuyingPayment>),
    getCurrentData: () => {
      return {
        payment: paymentManager.getPayment(),
        invoices: invoiceManager.getInvoices()
      };
    },
    setFormData: (data: Partial<BuyingPayment>) => {
      setPaymentData(data);
    },
    resetData: () => {
      paymentManager.reset();
      invoiceManager.reset();
    },
    loading: fetching
  });

  const currency = React.useMemo(() => {
    return currencies.find((c) => c.id === paymentManager.currencyId);
  }, [paymentManager.currencyId, currencies]);

  const { mutate: updatePayment, isPending: isUpdatePending } = useMutation({
    mutationFn: (data: { payment: UpdateBuyingPaymentDto; files: File[] }) =>
      api.buyingPayment.update(data.payment, data.files),
    onSuccess: async() => {
      toast.success(tInvoicing('payment.action_update_success'));
      globalReset()
      await router.push('/buying/payments');
    },
 onError: (error: AxiosError<any>) => {
      toast.error(
        getErrorMessage({
          error,
          namespace: 'invoicing',
          fallbackKey: 'payment.action_update_failure',
          t: tInvoicing
        })
      );
    }
  });

  const onSubmit = () => {
    const invoices: BuyingPaymentInvoiceEntry[] = invoiceManager
      .getInvoices()
      .map((invoice: BuyingPaymentInvoiceEntry) => ({
        invoiceId: invoice.invoice?.id,
        convertionRate: invoice.convertionRate,
        amount: invoice.amount
      }));
    const used = invoiceManager.calculateUsedAmount();
    const paid = dinero({
      amount: createDineroAmountFromFloatWithDynamicCurrency(
        (paymentManager.amount || 0) + (paymentManager.fee || 0),
        currency?.digitAfterComma || 3
      ),
      precision: currency?.digitAfterComma || 3
    }).toUnit();

    const payment: UpdateBuyingPaymentDto = {
      id: paymentManager.id,
      amount: paymentManager.amount,
      fee: paymentManager.fee,
      date: paymentManager.date?.toString(),
      mode: paymentManager.mode,
      notes: paymentManager.notes,
      currencyId: paymentManager.currencyId,
      convertionRateToCabinet: paymentManager.convertionRateToCabinet,
      firmId: paymentManager.firmId,
      invoices,
      uploads: paymentManager.uploadedFiles.filter((u) => !!u.upload).map((u) => u.upload)
    };
    const validation = api.buyingPayment.validate(payment, used, paid);
    if (validation.message) {
      toast.error(tCommon(validation.message));
    } else {
      updatePayment({
        payment,
        files: paymentManager.uploadedFiles.filter((u) => !u.upload).map((u) => u.file)
      });
    }
  };
  const { showDialog, confirmLeave, cancelLeave } = useWarnOnLeave(!isDisabled);

  return (
    <>
           <LeaveWarningDialog
                open={showDialog}
                onConfirmLeave={confirmLeave}
                onCancelLeave={cancelLeave}
                updateType={'simple'}
        
              />
    <div className={cn('overflow-auto no-scrollbar px-10 py-6', className)}>
      {/* Main Container */}
      <div className={cn('flex flex-col gap-4 xl:flex-row xl:gap-4', false ? 'pointer-events-none' : '')}>
        {/* First Card */}
        <div className="w-full h-auto flex flex-col xl:w-9/12">
           <ScrollArea className="max-h-[calc(100vh-120px)] no-scrollbar rounded-lg ">
              <Card className="border no-scrollbar rounded-lg m-1">
              <CardContent className="p-5">
              {isMd && 
                <div className='flex justify-end items-center p-1' >
                <Sheet>
                  <SheetTrigger asChild>
                  <Button
                    className="h-8 px-2 lg:px-3  text-md font-bold"
                    variant="ghost">
                    
                      
                    <SlidersHorizontal  className="h-5 w-5 mr-3" />

                    {tCommon('commands.controls')}
                  </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-full max-w-sm">
                    <ScrollArea className="h-full">
                      <div className="p-4">
                      <PaymentControlSection
                isDataAltered={isDisabled}
                  handleSubmit={onSubmit}
                  reset={globalReset}
                  loading={false}
                  edit={editMode}
                />
                      </div>
                    </ScrollArea>
                  </SheetContent>
                </Sheet>
                </div>
              }
                <PaymentGeneralInformation
                  className="pb-5 border-b"
                  firms={firms}
                  currencies={currencies.filter(
                    (c) => c.id == cabinet?.currencyId || c.id == paymentManager?.firm?.currencyId
                  )}
                  cabinetCurrencyId={cabinet?.currencyId}
                  loading={fetching}
                  edit={editMode}
                />
                {paymentManager.firmId && (
                  <PaymentInvoiceManagement 
                  className="pb-5 border-b" 
                  loading={fetching} 
                  edit={editMode}/>
                )}
                {/* Extra Options (files) */}
                <div>
                  <PaymentExtraOptions loading={fetching} edit={editMode} />
                </div>
                <div className="flex gap-10 mt-5">
                  <Textarea
                  disabled={!editMode}
                    placeholder={tInvoicing('payment.attributes.notes')}
                    className="resize-none w-2/3"
                    rows={7}
                  />
                  <div className="w-1/3 my-auto">
                    {/* Final Financial Information */}
                    <PaymentFinancialInformation currency={currency}/>
                  </div>
                </div>
              </CardContent>
            </Card>
          </ScrollArea>
        </div>
        {/* Second Card */}
        {!isMd &&
        <div className="w-full xl:mt-0 xl:w-3/12">
          <ScrollArea className=" h-fit border rounded-lg">
            <Card className="border-0">
              <CardContent className="p-5 ">
                <PaymentControlSection
                isDataAltered={isDisabled}
                  handleSubmit={onSubmit}
                  reset={globalReset}
                  loading={false}
                  edit={editMode}
                />
              </CardContent>
            </Card>
          </ScrollArea>
        </div>
}
      </div>
    </div>
    </>

  );
};
