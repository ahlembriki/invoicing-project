import React, { useCallback, useState } from 'react';
import { cn } from '@/lib/utils';
import { api } from '@/api';
import { Spinner } from '@/components/common';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import useTax from '@/hooks/content/useTax';
import useFirmChoice from '@/hooks/content/useFirmChoice';

import { toast } from 'sonner';
import { useMutation, useQuery } from '@tanstack/react-query';
import { getErrorMessage } from '@/utils/errors';
import { DISCOUNT_TYPE } from '@/types/enums/discount-types';
import { useDebounce } from '@/hooks/other/useDebounce';
import { useQuotationManager } from './hooks/useQuotationManager';
import { useQuotationArticleManager } from './hooks/useQuotationArticleManager';
import { useQuotationControlManager } from './hooks/useQuotationControlManager';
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
import {
  BUYING_QUOTATION_STATUS,
  BuyingArticleQuotationEntry,
  BuyingQuotation,
  BuyingQuotationUploadedFile,
  UpdateBuyingQuotationDto
} from '@/types/quotations/buying-quotation';
import { QuotationReferenceDocument } from './form/QuotationReferenceDocument';
import useFirmBankAccount from '@/hooks/content/useFirmBankAccount';
import { useWarnOnLeave } from '@/hooks/other/useWarnOnLeave';
import { LeaveWarningDialog } from '@/components/common/LeaveWarningDialog';
import { useMediaQuery } from '@/hooks/other/useMediaQuery';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Cross2Icon } from '@radix-ui/react-icons';
import { PackagePlus, SlidersHorizontal } from 'lucide-react';
import { AxiosError } from 'axios';

interface QuotationFormProps {
  className?: string;
  quotationId: string;
  editQuery?: boolean;
}

export const QuotationUpdateForm = ({ className, quotationId, editQuery = true }: QuotationFormProps) => {
  const router = useRouter();

  const { t: tCommon, ready: commonReady } = useTranslation('common');
  const { t: tInvoicing, ready: invoicingReady } = useTranslation('invoicing');
  const isMd = useMediaQuery('(max-width: 1279px)');

  // Stores
  const quotationManager = useQuotationManager();
  const controlManager = useQuotationControlManager();
  const articleManager = useQuotationArticleManager();
  const [initialSeq, setInitialSeq] = useState<any>(null)



  // Fetch quotation data
  const {
    isPending: isFetchPending,
    data: quotationResp,
    refetch: refetchQuotation
  } = useQuery({
    queryKey: ['quotation', quotationId],
    queryFn: async () => {
      try {
        const quotation = await api.buyingQuotation.findOne(parseInt(quotationId));
        setInitialSeq(quotation.sequential)

        if (quotation.referenceDocId) {
          const blob = await api.upload.fetchBlobById(quotation.referenceDocId);
          if (blob) {
            const file = new File([blob], quotation.referenceDoc?.filename || "referenceDoc", { type: blob.type });
            return { ...quotation, referenceDocFile: file };
          }
        }
        return quotation;
      } catch (error) {
        throw new Error('Failed to fetch quotation');
      }
    }
  });

  const quotation = React.useMemo(() => quotationResp || null, [quotationResp]);

  // Set page title
  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    if (quotation?.sequential || quotation?.id) {
      setRoutes([
        { title: tCommon('menu.buying') },
        { title: tInvoicing('quotation.plural'), href: '/buying/quotations' },
        {
          title: quotation?.sequential
            ? `${tInvoicing('quotation.singular')} N° ${quotation.sequential}`
            : tInvoicing('quotation.add_button_label')
        }
      ]);
    }
  }, [quotation?.sequential, quotation?.id, tCommon, tInvoicing]);

  const editMode = React.useMemo(() => {
    const editModeStatuses = [BUYING_QUOTATION_STATUS.Validated, BUYING_QUOTATION_STATUS.Draft];
    if (!editQuery) {
      return editQuery;
    }
    return quotation?.status && editModeStatuses.includes(quotation.status);
  }, [quotation?.status, editQuery]);

  // Fetch options
  const { firms, isFetchFirmsPending } = useFirmChoice([
    'interlocutorsToFirm',
    'interlocutorsToFirm.interlocutor',
    'currency'
  ]);
  const { taxes, isFetchTaxesPending } = useTax();
  const { currencies, isFetchCurrenciesPending } = useCurrency();
  const { defaultCondition, isFetchDefaultConditionPending } = useDefaultCondition(
    ACTIVITY_TYPE.BUYING,
    DOCUMENT_TYPE.QUOTATION
  );

  const fetching = isFetchPending || isFetchFirmsPending || isFetchTaxesPending ||
    isFetchCurrenciesPending ||
    isFetchDefaultConditionPending || !commonReady || !invoicingReady;

  const { value: debounceFetching } = useDebounce(fetching, 500);

  // Financial calculations
  const digitAfterComma = React.useMemo(() => {
    return quotationManager.currency?.digitAfterComma || 3;
  }, [quotationManager.currency]);

  React.useEffect(() => {
    if (!quotationManager.currency) return;

    const zero = dinero({ amount: 0, precision: digitAfterComma });
    const articles = articleManager.getArticles() || [];

    if (articles.length === 0) {
      if (quotationManager.subTotal !== 0) quotationManager.set('subTotal', 0);
      if (quotationManager.total !== 0) quotationManager.set('total', 0);
      return;
    }

    const subTotal = articles.reduce((acc, article) => {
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

    const total = articles.reduce(
      (acc, article) => acc.add(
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
    if (quotationManager.discountType === DISCOUNT_TYPE.PERCENTAGE) {
      const discountAmount = total.multiply(quotationManager.discount / 100);
      finalTotal = total.subtract(discountAmount);
    } else {
      const discountAmount = dinero({
        amount: createDineroAmountFromFloatWithDynamicCurrency(
          quotationManager.discount || 0,
          digitAfterComma
        ),
        precision: digitAfterComma
      });
      finalTotal = total.subtract(discountAmount);
    }

    // Only update if values changed
    if (subTotal.toUnit() !== quotationManager.subTotal) {
      quotationManager.set('subTotal', subTotal.toUnit());
    }
    if (finalTotal.toUnit() !== quotationManager.total) {
      quotationManager.set('total', finalTotal.toUnit());
    }
  }, [
    articleManager.articles,
    quotationManager.discount,
    quotationManager.discountType,
    digitAfterComma
  ]);

  // Set quotation data
  const setQuotationData = React.useCallback((data: Partial<BuyingQuotation & { files: BuyingQuotationUploadedFile[] }>) => {
    if (!data) return;

    quotationManager.setQuotation({
      ...data,
      referenceDoc: data.referenceDoc,
      referenceDocId: data.referenceDocId,
      referenceDocFile: data.referenceDocFile,
    }, firms);

    controlManager.setControls({
      isBankAccountDetailsHidden: !data?.quotationMetaData?.hasBankingDetails,
      isArticleDescriptionHidden: !data?.quotationMetaData?.showArticleDescription,
      isGeneralConditionsHidden: !data?.quotationMetaData?.hasGeneralConditions,
      bankAccount: data?.bankAccount
    });

    articleManager.setArticles(data?.articleQuotationEntries || []);
  }, [firms]);

  // Initialized state
  const { isDisabled, globalReset } = useInitializedState({
    data: quotation || {},
    getCurrentData: React.useCallback(() => ({
      quotation: quotationManager.getQuotation(),
      articles: articleManager.getArticles(),
      controls: controlManager.getControls(),
    }), [quotationManager, articleManager, controlManager]),
    setFormData: setQuotationData,
    resetData: React.useCallback(() => {
      quotationManager.reset();
      articleManager.reset();
      controlManager.reset();
    }, [quotationManager, articleManager, controlManager]),
    loading: fetching
  });

  // Update quotation mutation
  const { mutate: updateQuotation, isPending: isUpdatingPending } = useMutation({
    mutationFn: (data: { quotation: UpdateBuyingQuotationDto; files: File[] }) =>
      api.buyingQuotation.update(data.quotation, data.files),
    onSuccess: async (data) => {
      if (data.status === BUYING_QUOTATION_STATUS.Invoiced) {
        toast.success(tInvoicing('quotation.action_invoice_success'));
        await refetchQuotation();
        router.push(`/buying/invoice/${data.invoices[data.invoices.length - 1].id}/edit`);
      } else {
        await refetchQuotation();
        globalReset();
        toast.success(tInvoicing('quotation.action_update_success'));
        router.push('/buying/quotations');
      }
    },
    onError: (error: AxiosError<any>, data) => {
      let fallbackKey = 'quotation.action_update_failure'
      if (data.quotation.status == BUYING_QUOTATION_STATUS.Validated) {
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

  // Submit handler
  const onSubmit = async (status: BUYING_QUOTATION_STATUS) => {
    const articlesDto: BuyingArticleQuotationEntry[] = articleManager.getArticles()?.map((article) => ({
      article: {
        title: article?.article?.title,
        description: controlManager.isArticleDescriptionHidden ? '' : article?.article?.description
      },
      quantity: article?.quantity || 0,
      unit_price: article?.unit_price || 0,
      discount: article?.discount || 0,
      discount_type: article?.discount_type === 'PERCENTAGE'
        ? DISCOUNT_TYPE.PERCENTAGE
        : DISCOUNT_TYPE.AMOUNT,
      taxes: article?.articleQuotationEntryTaxes?.map((entry) => entry?.tax?.id) || []
    }));

    const quotationDto: UpdateBuyingQuotationDto = {
      id: quotationManager.id,
      sequential: quotationManager.sequential,
      date: quotationManager.date?.toISOString(),
      dueDate: quotationManager.dueDate?.toISOString(),
      object: quotationManager.object,
      cabinetId: quotationManager.firm?.cabinetId,
      firmId: quotationManager.firm?.id,
      interlocutorId: quotationManager.interlocutor?.id,
      currencyId: quotationManager.currency?.id,
      bankAccountId: !controlManager.isBankAccountDetailsHidden
        ? quotationManager.bankAccount?.id
        : undefined,
      status,
      generalConditions: !controlManager.isGeneralConditionsHidden
        ? quotationManager.generalConditions
        : '',
      notes: quotationManager.notes,
      articleQuotationEntries: articlesDto,
      discount: quotationManager.discount,
      discount_type: quotationManager.discountType === 'PERCENTAGE'
        ? DISCOUNT_TYPE.PERCENTAGE
        : DISCOUNT_TYPE.AMOUNT,
      quotationMetaData: {
        showArticleDescription: !controlManager.isArticleDescriptionHidden,
        hasBankingDetails: !controlManager.isBankAccountDetailsHidden,
        hasGeneralConditions: !controlManager.isGeneralConditionsHidden
      },
      referenceDocId: quotationManager.referenceDocId,
      referenceDocFile: quotationManager.referenceDocFile,
      uploads: quotationManager.uploadedFiles.filter((u) => !!u.upload).map((u) => u.upload),
    };

    try {
      const validation = await api.buyingQuotation.validate(quotationDto);
      if (validation.message) {
        toast.error(tCommon(validation.message));
      } else {
        updateQuotation({
          quotation: quotationDto,
          files: quotationManager.uploadedFiles.filter((u) => !u.upload).map((u) => u.file)
        });
      }
    } catch (error) {
      toast.error('Erreur lors de la validation du devis');
    }
  };
  const handleConfirm = useCallback(async () => {
    if (quotationManager.id) {
      await api.buyingQuotation.remove(quotationManager.id);
      globalReset();
    }
  }, [quotationManager, globalReset]);

  const { showDialog, confirmLeave, cancelLeave } = useWarnOnLeave(
    !isDisabled || initialSeq === null,
    initialSeq === null ? handleConfirm : undefined
  );
  if (debounceFetching) return <Spinner className="h-screen" />;

  return (
    <>
      <LeaveWarningDialog
        open={showDialog}
        onConfirmLeave={confirmLeave}
        onCancelLeave={cancelLeave}
        updateType={initialSeq === null ? 'duplicate' : 'simple'}
      />
      <div className={cn('overflow-auto no-scrollbar px-10 py-6', className)}>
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
                        {quotationManager.status === BUYING_QUOTATION_STATUS.Invoiced && quotation?.invoices?.length != 0 && (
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
                                currencies={currencies}
                                invoices={quotation?.invoices || []}
                                handleSubmit={() => onSubmit(quotationManager.status)}
                                handleSubmitDraft={() => onSubmit(BUYING_QUOTATION_STATUS.Draft)}
                                handleSubmitValidated={() => onSubmit(BUYING_QUOTATION_STATUS.Validated)}
                                loading={debounceFetching}
                                reset={globalReset}
                                edit={editMode}
                                haveSeq={initialSeq !== null}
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
                    edit={editMode}
                    loading={debounceFetching}
                  />
                  <QuotationArticleManagement
                    className="my-5"
                    taxes={taxes}
                    edit={editMode}
                    isArticleDescriptionHidden={controlManager.isArticleDescriptionHidden}
                    loading={debounceFetching}
                  />
                  <QuotationExtraOptions edit={editMode} />
                  <div className="flex gap-10 m-5">
                    <QuotationGeneralConditions
                      className="flex flex-col w-2/3 my-auto"
                      isPending={debounceFetching}
                      hidden={controlManager.isGeneralConditionsHidden}
                      defaultCondition={defaultCondition}
                      edit={editMode}
                    />
                    <div className="w-1/3 my-auto">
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
            <div className="w-full xl:mt-0 xl:w-3/12">
              <ScrollArea className="max-h-[calc(100vh-120px)] border rounded-lg">
                <Card className="border-0">
                  <CardContent className="p-5">
                    <QuotationControlSection
                      status={quotationManager.status}
                      isDataAltered={isDisabled}
                      currencies={currencies}
                      invoices={quotation?.invoices || []}
                      handleSubmit={() => onSubmit(quotationManager.status)}
                      handleSubmitDraft={() => onSubmit(BUYING_QUOTATION_STATUS.Draft)}
                      handleSubmitValidated={() => onSubmit(BUYING_QUOTATION_STATUS.Validated)}
                      loading={debounceFetching}
                      reset={globalReset}
                      edit={editMode}
                      haveSeq={initialSeq !== null}
                    />
                  </CardContent>
                </Card>
              </ScrollArea>
            </div>
          }

        </div>
      </div></>
  );
};
