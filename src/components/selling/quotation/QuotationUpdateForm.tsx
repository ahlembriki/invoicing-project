import React from 'react';
import { cn } from '@/lib/utils';
import { api } from '@/api';
import {
  ArticleQuotationEntry,
  QUOTATION_STATUS,
  Quotation,
  QuotationUploadedFile,
  UpdateQuotationDto
} from '@/types';
import { Spinner } from '@/components/common';
import { Card, CardContent } from '@/components/ui/card';
import useTax from '@/hooks/content/useTax';
import useFirmChoice from '@/hooks/content/useFirmChoice';
import useBankAccount from '@/hooks/content/useBankAccount';
import { toast } from 'sonner';
import { useMutation, useQuery } from '@tanstack/react-query';
import { getErrorMessage } from '@/utils/errors';
import { DISCOUNT_TYPE } from '@/types/enums/discount-types';
import { useDebounce } from '@/hooks/other/useDebounce';
import { useQuotationManager } from './hooks/useQuotationManager';
import { useQuotationArticleManager } from './hooks/useQuotationArticleManager';
import { useQuotationControlManager } from './hooks/useQuotationControlManager';
import _ from 'lodash';
import useCurrency from '@/hooks/content/useCurrency';
import { useTranslation } from 'react-i18next';
import { ScrollArea } from '@/components/ui/scroll-area';
import { QuotationExtraOptions } from './form/QuotationExtraOptions';
import { QuotationGeneralConditions } from './form/QuotationGeneralConditions';
import useDefaultCondition from '@/hooks/content/useDefaultCondition';
import { ACTIVITY_TYPE } from '@/types/enums/activity-type';
import { DOCUMENT_TYPE } from '@/types/enums/document-type';
import { useRouter } from 'next/router';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import useInitializedState from '@/hooks/use-initialized-state';
import { QuotationGeneralInformation } from './form/QuotationGeneralInformation';
import { QuotationArticleManagement } from './form/QuotationArticleManagement';
import { QuotationFinancialInformation } from './form/QuotationFinancialInformation';
import { QuotationControlSection } from './form/QuotationControlSection';
import dinero from 'dinero.js';
import { createDineroAmountFromFloatWithDynamicCurrency } from '@/utils/money.utils';
import { useWarnOnLeave } from '../../../hooks/other/useWarnOnLeave';
import { LeaveWarningDialog } from '../../common/LeaveWarningDialog';
import { useMediaQuery } from '@/hooks/other/useMediaQuery';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AxiosError } from 'axios';

interface QuotationFormProps {
  className?: string;
  quotationId: string;
  editQuery?: boolean
}

export const QuotationUpdateForm = ({ className, quotationId, editQuery = true }: QuotationFormProps) => {
  //next-router
  const router = useRouter();

  //translations
  const { t: tCommon, ready: commonReady } = useTranslation('common');
  const { t: tInvoicing, ready: invoicingReady } = useTranslation('invoicing');

  const isMd = useMediaQuery('(max-width: 1279px)');

  // Stores
  const quotationManager = useQuotationManager();
  const controlManager = useQuotationControlManager();
  const articleManager = useQuotationArticleManager();

  //Fetch options
  const {
    isPending: isFetchPending,
    data: quotationResp,
    refetch: refetchQuotation
  } = useQuery({
    queryKey: ['quotation', quotationId],
    queryFn: () => api.quotation.findOne(parseInt(quotationId))
  });
  const quotation = React.useMemo(() => {
    return quotationResp || null;
  }, [quotationResp]);

  //set page title in the breadcrumb
  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    if (quotation?.sequential)
      setRoutes([
        { title: tCommon('menu.selling') },
        { title: tInvoicing('quotation.plural'), href: '/selling/quotations' },
        { title: tInvoicing('quotation.singular') + ' N° ' + quotation?.sequential }
      ]);
  }, [router.locale, quotation?.sequential]);

  //recognize if the form can be edited
  const editMode = React.useMemo(() => {
    const editModeStatuses = [QUOTATION_STATUS.Validated, QUOTATION_STATUS.Draft];
    if (!editQuery) {
      return editQuery;
    }
    return quotation?.status && editModeStatuses.includes(quotation.status);
  }, [quotation?.status, editQuery]);


  // Fetch options
  const { firms, isFetchFirmsPending } = useFirmChoice([
    'interlocutorsToFirm',
    'interlocutorsToFirm.interlocutor',
    'invoicingAddress',
    'deliveryAddress',
    'currency'
  ]);
  const { taxes, isFetchTaxesPending } = useTax();
  const { currencies, isFetchCurrenciesPending } = useCurrency();
  const { bankAccounts, isFetchBankAccountsPending } = useBankAccount();
  const { defaultCondition, isFetchDefaultConditionPending } = useDefaultCondition(
    ACTIVITY_TYPE.SELLING,
    DOCUMENT_TYPE.QUOTATION
  );
  const fetching =
    isFetchPending ||
    isFetchFirmsPending ||
    isFetchTaxesPending ||
    isFetchCurrenciesPending ||
    isFetchBankAccountsPending ||
    isFetchDefaultConditionPending ||
    !commonReady ||
    !invoicingReady;
  const { value: debounceFetching } = useDebounce<boolean>(fetching, 500);

  const digitAfterComma = React.useMemo(() => {
    return quotationManager.currency?.digitAfterComma || 3;
  }, [quotationManager.currency]);

  // perform calculations when the financialy Information are changed
  React.useEffect(() => {
    const zero = dinero({ amount: 0, precision: digitAfterComma });
    // Calculate subTotal
    const subTotal = articleManager.getArticles()?.reduce((acc, article) => {
      return acc.add(
        dinero({
          amount: createDineroAmountFromFloatWithDynamicCurrency(
            article?.subTotal || 0,
            digitAfterComma
          ),
          precision: digitAfterComma
        })
      );
    }, zero);
    quotationManager.set('subTotal', subTotal.toUnit());
    // Calculate total
    const total = articleManager.getArticles()?.reduce(
      (acc, article) =>
        acc.add(
          dinero({
            amount: createDineroAmountFromFloatWithDynamicCurrency(
              article?.total || 0,
              digitAfterComma
            ),
            precision: digitAfterComma
          })
        ),
      zero
    );
    let finalTotal = total;
    // Apply discount
    if (quotationManager.discountType === DISCOUNT_TYPE.PERCENTAGE) {
      const discountAmount = total.multiply(quotationManager.discount / 100);
      finalTotal = total.subtract(discountAmount);
    } else {
      const discountAmount = dinero({
        amount: createDineroAmountFromFloatWithDynamicCurrency(
          quotationManager?.discount || 0,
          digitAfterComma
        ),
        precision: digitAfterComma
      });
      finalTotal = total.subtract(discountAmount);
    }
    quotationManager.set('total', finalTotal.toUnit());
  }, [articleManager.articles, quotationManager.discount, quotationManager.discountType]);

  //full quotation setter across multiple stores
  const setQuotationData = (data: Partial<Quotation & { files: QuotationUploadedFile[] }>) => {
    //quotation infos
    data && quotationManager.setQuotation(data, firms, bankAccounts);

    //quotation meta infos
    controlManager.setControls({
      isBankAccountDetailsHidden: !data?.quotationMetaData?.hasBankingDetails,
      isInvoiceAddressHidden: !data?.quotationMetaData?.showInvoiceAddress,
      isDeliveryAddressHidden: !data?.quotationMetaData?.showDeliveryAddress,
      isArticleDescriptionHidden: !data?.quotationMetaData?.showArticleDescription,
      isGeneralConditionsHidden: !data?.quotationMetaData?.hasGeneralConditions
    });
    //quotation article infos
    articleManager.setArticles(data?.articleQuotationEntries || []);
  };

  //initialized value to detect changement whiie modifying the quotation
  const { isDisabled, globalReset } = useInitializedState({
    data: quotation || ({} as Partial<Quotation & { files: QuotationUploadedFile[] }>),
    getCurrentData: () => {
      return {
        quotation: quotationManager.getQuotation(),
        articles: articleManager.getArticles(),
        controls: controlManager.getControls()
      };
    },
    setFormData: (data: Partial<Quotation & { files: QuotationUploadedFile[] }>) => {
      setQuotationData(data);
    },
    resetData: () => {
      quotationManager.reset();
      articleManager.reset();
      controlManager.reset();
    },
    loading: fetching
  });

  //update quotation mutator
  const { mutate: updateQuotation, isPending: isUpdatingPending } = useMutation({
    mutationFn: (data: { quotation: UpdateQuotationDto; files: File[] }) =>
      api.quotation.update(data.quotation, data.files),
    onSuccess: async (data) => {
      if (data.status == QUOTATION_STATUS.Invoiced) {
        toast.success(tInvoicing('quotation.action_invoice_success'));
        router.push(`/selling/invoice/${data.invoices[data?.invoices?.length - 1].id}/edit`);
      } else {
        globalReset();
        toast.success(tInvoicing('quotation.action_update_success'));
        router.push('/selling/quotations');

      }
      refetchQuotation();
    },
    onError: (error: AxiosError<any>, data) => {
      let fallbackKey = 'quotation.action_update_failure'
      if (data.quotation.status == QUOTATION_STATUS.Accepted) {
        fallbackKey = 'quotation.action_invoice_failure'
      }

      toast.error(
        getErrorMessage({
          error,
          namespace: 'invoicing',
          fallbackKey: fallbackKey,
          t: tInvoicing
        })
      );
    }
  });

  //update handler
  const onSubmit = (status: QUOTATION_STATUS) => {
    const articlesDto: ArticleQuotationEntry[] = articleManager.getArticles()?.map((article) => ({
      article: {
        title: article?.article?.title,
        description: controlManager.isArticleDescriptionHidden ? '' : article?.article?.description
      },
      quantity: article?.quantity || 0,
      unit_price: article?.unit_price || 0,
      discount: article?.discount || 0,
      discount_type:
        article?.discount_type === 'PERCENTAGE' ? DISCOUNT_TYPE.PERCENTAGE : DISCOUNT_TYPE.AMOUNT,
      taxes: article?.articleQuotationEntryTaxes?.map((entry) => entry?.tax?.id) || []
    }));

    const quotation: UpdateQuotationDto = {
      id: quotationManager?.id,
      date: quotationManager?.date?.toString(),
      dueDate: quotationManager?.dueDate?.toString(),
      object: quotationManager?.object,
      cabinetId: quotationManager?.firm?.cabinetId,
      firmId: quotationManager?.firm?.id,
      interlocutorId: quotationManager?.interlocutor?.id,
      currencyId: quotationManager?.currency?.id,
      bankAccountId: !controlManager?.isBankAccountDetailsHidden
        ? quotationManager?.bankAccount?.id
        : null,
      status,
      generalConditions: !controlManager.isGeneralConditionsHidden
        ? quotationManager?.generalConditions
        : '',
      notes: quotationManager?.notes,
      articleQuotationEntries: articlesDto,
      discount: quotationManager?.discount,
      discount_type:
        quotationManager?.discountType === 'PERCENTAGE'
          ? DISCOUNT_TYPE.PERCENTAGE
          : DISCOUNT_TYPE.AMOUNT,
      quotationMetaData: {
        showDeliveryAddress: !controlManager?.isDeliveryAddressHidden,
        showInvoiceAddress: !controlManager?.isInvoiceAddressHidden,
        showArticleDescription: !controlManager?.isArticleDescriptionHidden,
        hasBankingDetails: !controlManager.isBankAccountDetailsHidden,
        hasGeneralConditions: !controlManager.isGeneralConditionsHidden
      },
      uploads: quotationManager.uploadedFiles.filter((u) => !!u.upload).map((u) => u.upload)
    };
    const validation = api.quotation.validate(quotation);
    if (validation.message) {
      toast.error(tCommon(validation.message));
    } else {
      updateQuotation({
        quotation,
        files: quotationManager.uploadedFiles.filter((u) => !u.upload).map((u) => u.file)
      });
    }
  };
  const { showDialog, confirmLeave, cancelLeave } = useWarnOnLeave(!isDisabled);
  if (debounceFetching) return <Spinner className="h-screen" />;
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
        <div className={cn('block xl:flex gap-4', isUpdatingPending ? 'pointer-events-none' : '')}>
          {/* First Card */}
          <div className="w-full h-auto flex flex-col xl:w-9/12">
            <ScrollArea className="max-h-[calc(100vh-120px)] no-scrollbar rounded-lg ">
              <Card className="border no-scrollbar rounded-lg m-1">
                <CardContent className="p-5">
                  {isMd &&
                    <div className='flex justify-between items-center p-1' >
                      <div>
                        <span className='text-md font-bold'>{tInvoicing('quotation.attributes.status')} :</span>
                        <span className='text-md font-extrabold text-gray-500 ml-2 mr-1'>{tInvoicing(quotationManager.status)}</span>
                        {quotationManager.status === QUOTATION_STATUS.Invoiced && quotation?.invoices?.length != 0 && (
                          <span className='text-md  font-extrabold text-gray-500'>({quotation?.invoices?.length})</span>
                        )}
                      </div>
                      <Sheet>
                        <SheetTrigger asChild>
                          <Button
                            className="h-8 px-2 lg:px-3  text-md font-bold"
                            variant="ghost">


                            <SlidersHorizontal className="h-5 w-5 mr-3" />

                            {tCommon('commands.controls')}
                          </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-full max-w-sm">
                          <ScrollArea className="h-full">
                            <div className="p-4">
                              <QuotationControlSection
                                status={quotationManager.status}
                                isDataAltered={isDisabled}
                                bankAccounts={bankAccounts}
                                currencies={currencies}
                                invoices={quotation?.invoices || []}
                                handleSubmit={() => onSubmit(quotationManager.status)}
                                handleSubmitDraft={() => onSubmit(QUOTATION_STATUS.Draft)}
                                handleSubmitValidated={() => onSubmit(QUOTATION_STATUS.Validated)}
                                handleSubmitSent={() => onSubmit(QUOTATION_STATUS.Sent)}
                                handleSubmitAccepted={() => onSubmit(QUOTATION_STATUS.Accepted)}
                                handleSubmitRejected={() => onSubmit(QUOTATION_STATUS.Rejected)}
                                loading={debounceFetching}
                                refetch={refetchQuotation}
                                reset={globalReset}
                                edit={editMode}
                              />
                            </div>
                          </ScrollArea>
                        </SheetContent>
                      </Sheet>
                    </div>
                  }
                  <QuotationGeneralInformation
                    className="mb-5"
                    firms={firms}
                    isInvoicingAddressHidden={controlManager.isInvoiceAddressHidden}
                    isDeliveryAddressHidden={controlManager.isDeliveryAddressHidden}
                    edit={editMode}
                    loading={debounceFetching}
                  />
                  {/* Article Management */}
                  <QuotationArticleManagement
                    className="my-5"
                    taxes={taxes}
                    edit={editMode}
                    isArticleDescriptionHidden={controlManager.isArticleDescriptionHidden}
                    loading={debounceFetching}
                  />
                  {/* File Upload & Notes */}
                  <QuotationExtraOptions edit={editMode} />
                  {/* Other Information */}
                  <div className="flex gap-10 m-5">
                    <QuotationGeneralConditions
                      className="flex flex-col w-2/3 my-auto"
                      isPending={debounceFetching}
                      hidden={controlManager.isGeneralConditionsHidden}
                      defaultCondition={defaultCondition}
                      edit={editMode}
                    />
                    <div className="w-1/3 my-auto">
                      {/* Final Financial Information */}
                      <QuotationFinancialInformation
                        subTotal={quotationManager.subTotal}
                        total={quotationManager.total}
                        currency={quotationManager.currency}
                        loading={debounceFetching}
                        edit={editMode}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScrollArea>
          </div>
          {/* Second Card */}
          {!isMd &&
            <div className="w-full xl:mt-0 xl:w-3/12 ">
              <ScrollArea className=" max-h-[calc(100vh-120px)] border rounded-lg">
                <Card className="border-0 ">
                  <CardContent className="p-5">
                    <QuotationControlSection
                      status={quotationManager.status}
                      isDataAltered={isDisabled}
                      bankAccounts={bankAccounts}
                      currencies={currencies}
                      invoices={quotation?.invoices || []}
                      handleSubmit={() => onSubmit(quotationManager.status)}
                      handleSubmitDraft={() => onSubmit(QUOTATION_STATUS.Draft)}
                      handleSubmitValidated={() => onSubmit(QUOTATION_STATUS.Validated)}
                      handleSubmitSent={() => onSubmit(QUOTATION_STATUS.Sent)}
                      handleSubmitAccepted={() => onSubmit(QUOTATION_STATUS.Accepted)}
                      handleSubmitRejected={() => onSubmit(QUOTATION_STATUS.Rejected)}
                      loading={debounceFetching}
                      refetch={refetchQuotation}
                      reset={globalReset}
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
