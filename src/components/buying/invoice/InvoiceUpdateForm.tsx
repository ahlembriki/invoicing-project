import React, { useCallback, useState } from 'react';
import { cn } from '@/lib/utils';
import { api, } from '@/api';
import {
  BuyingArticleInvoiceEntry,
  BUYING_INVOICE_STATUS,
  BuyingInvoice,
  BuyingInvoiceUploadedFile,
  UpdateBuyingInvoiceDto,
} from '@/types/invoices/buying-invoice';
import { Spinner } from '@/components/common';
import { Card, CardContent } from '@/components/ui/card';
import useTax from '@/hooks/content/useTax';
import useFirmChoice from '@/hooks/content/useFirmChoice';
import useFirmBankAccount from '@/hooks/content/useFirmBankAccount';
import { toast } from 'sonner';
import { useMutation, useQuery } from '@tanstack/react-query';
import { getErrorMessage } from '@/utils/errors';
import { DISCOUNT_TYPE } from '@/types/enums/discount-types';
import { useDebounce } from '@/hooks/other/useDebounce';
import { useInvoiceManager } from './hooks/useInvoiceManager';
import { useInvoiceArticleManager } from './hooks/useInvoiceArticleManager';
import { useInvoiceControlManager } from './hooks/useInvoiceControlManager';
import _ from 'lodash';
import useCurrency from '@/hooks/content/useCurrency';
import { useTranslation } from 'react-i18next';
import { ScrollArea } from '@/components/ui/scroll-area';
import { InvoiceExtraOptions } from './form/InvoiceExtraOptions';
import { InvoiceGeneralConditions } from './form/InvoiceGeneralConditions';
import useDefaultCondition from '@/hooks/content/useDefaultCondition';
import { ACTIVITY_TYPE } from '@/types/enums/activity-type';
import { DOCUMENT_TYPE } from '@/types/enums/document-type';
import { useRouter } from 'next/router';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import useInitializedState from '@/hooks/use-initialized-state';
import { useQuotationManager } from '../quotation/hooks/useQuotationManager';
import useQuotationChoices from '@/hooks/content/useBuyingQuotationChoice';
import { InvoiceGeneralInformation } from './form/InvoiceGeneralInformation';
import { InvoiceArticleManagement } from './form/InvoiceArticleManagement';
import { InvoiceFinancialInformation } from './form/InvoiceFinancialInformation';
import { BuyingInvoiceControlSection } from './form/InvoiceControlSection';
import useTaxWithholding from '@/hooks/content/useTaxWitholding';
import dinero from 'dinero.js';
import { createDineroAmountFromFloatWithDynamicCurrency } from '@/utils/money.utils';
import { BUYING_QUOTATION_STATUS } from '@/types/quotations/buying-quotation';
import { InvoiceReferenceDocument } from './form/InvoiceReferenceDocument';
import { useWarnOnLeave } from '@/hooks/other/useWarnOnLeave';
import { LeaveWarningDialog } from '@/components/common/LeaveWarningDialog';
import { useMediaQuery } from '@/hooks/other/useMediaQuery';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { SlidersHorizontal } from 'lucide-react';

interface InvoiceFormProps {
  className?: string;
  invoiceId: string;
  editQuery?:boolean
}

export const InvoiceUpdateForm = ({ className, invoiceId,editQuery=true }: InvoiceFormProps) => {
  //next-router
  const router = useRouter();

  //translations
  const { t: tCommon, ready: commonReady } = useTranslation('common');
  const { t: tInvoicing, ready: invoicingReady } = useTranslation('invoicing');


    const isMd = useMediaQuery('(max-width: 1279px)'); 
  
  // Stores
  const invoiceManager = useInvoiceManager();
  const quotationManager = useQuotationManager();
  const controlManager = useInvoiceControlManager();
  const articleManager = useInvoiceArticleManager();

  const [initialSeq,setInitialSeq]=useState<any>(null)
  const [initialDueDate,setInitialDueDate]=useState<any>(null)


  //Fetch options
  const {
    isPending: isFetchPending,
    data: invoiceResp,
    refetch: refetchInvoice
  } = useQuery({
    queryKey: ['invoice', invoiceId],
    queryFn: async () => {
     try{
      const invoice = await api.buyingInvoice.findOne(parseInt(invoiceId));
      setInitialSeq(invoice.sequential)
      setInitialDueDate(invoice.dueDate)

      if (invoice.referenceDocId) {
        const blob = await api.upload.fetchBlobById(invoice.referenceDocId);
        if (blob) { 
         const file = new File([blob], invoice.referenceDoc?.filename || "referenceDoc", { type: blob.type })
        return { ...invoice, referenceDocFile: file };

        }
      
      }
     return invoice;
    }
    catch (error) {
      throw new Error('Failed to fetch invoice');
    }
  },
}
);
  const invoice = React.useMemo(() => {
    return invoiceResp || null;
  }, [invoiceResp]);

  //set page title in the breadcrumb
  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    if (invoice?.sequential || invoice?.id)
      setRoutes([
        { title: tCommon('menu.buying'), href: '/buying' },
        { title: tInvoicing('invoice.plural'), href: '/buying/invoices' },
        { title: invoice?.sequential ? tInvoicing('invoice.singular') + ' N° ' + invoice?.sequential : tInvoicing('invoice.add_button_label') }
      ]);
  }, [router.locale, invoice?.sequential]);

  //recognize if the form can be edited
  const editMode = React.useMemo(() => {
    const editModeStatuses = [BUYING_INVOICE_STATUS.Validated, BUYING_INVOICE_STATUS.Draft];
    if (!editQuery) {
      return editQuery;
    }
    return invoice?.status && editModeStatuses.includes(invoice?.status);
  }, [invoice?.status,editQuery]);

  // Fetch options
  const { firms, isFetchFirmsPending } = useFirmChoice([
    'interlocutorsToFirm',
    'interlocutorsToFirm.interlocutor',
    'currency'
  ]);
  const { quotations, isFetchQuotationPending } = useQuotationChoices(BUYING_QUOTATION_STATUS.Invoiced);
  const { taxes, isFetchTaxesPending } = useTax();
  const { currencies, isFetchCurrenciesPending } = useCurrency();
  const { firmBankAccounts, isFetchFirmBankAccountsPending } = useFirmBankAccount();
  const { taxWithholdings, isFetchTaxWithholdingsPending } = useTaxWithholding();
  const { defaultCondition, isFetchDefaultConditionPending } = useDefaultCondition(
    ACTIVITY_TYPE.BUYING,
    DOCUMENT_TYPE.INVOICE
  );
  const fetching =
    isFetchPending ||
    isFetchFirmsPending ||
    isFetchTaxesPending ||
    isFetchCurrenciesPending ||
    isFetchFirmBankAccountsPending ||
    isFetchDefaultConditionPending ||
    isFetchQuotationPending ||
    isFetchTaxWithholdingsPending ||
    !commonReady ||
    !invoicingReady;
  const { value: debounceFetching } = useDebounce<boolean>(fetching, 500);

  // perform calculations when the financialy Information are changed
  const digitAfterComma = React.useMemo(() => {
    return invoiceManager.currency?.digitAfterComma || 3;
  }, [invoiceManager.currency]);
  React.useEffect(() => {
    const zero = dinero({ amount: 0, precision: digitAfterComma });
    const articles = articleManager.getArticles() || [];
    const subTotal = articles?.reduce((acc, article) => {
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
    invoiceManager.set('subTotal', subTotal.toUnit());
    // Calculate total
    const total = articles?.reduce(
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
    if (invoiceManager.discountType === DISCOUNT_TYPE.PERCENTAGE) {
      const discountAmount = total.multiply(invoiceManager.discount / 100);
      finalTotal = total.subtract(discountAmount);
    } else {
      const discountAmount = dinero({
        amount: createDineroAmountFromFloatWithDynamicCurrency(
          invoiceManager?.discount || 0,
          digitAfterComma
        ),
        precision: digitAfterComma
      });
      finalTotal = total.subtract(discountAmount);
    }
    // Apply tax stamp if applicable
    if (invoiceManager.taxStampId) {
      const tax = taxes.find((t) => t.id === invoiceManager.taxStampId);
      if (tax) {
        const taxAmount = dinero({
          amount: createDineroAmountFromFloatWithDynamicCurrency(tax.value || 0, digitAfterComma),
          precision: digitAfterComma
        });
        finalTotal = finalTotal.add(taxAmount);
      }
    }
    invoiceManager.set('total', finalTotal.toUnit());
  }, [
    articleManager.articles,
    invoiceManager.discount,
    invoiceManager.discountType,
    invoiceManager.taxStampId
  ]);

  //full invoice setter across multiple stores
  const setInvoiceData = React.useCallback((data: Partial<BuyingInvoice & { files: BuyingInvoiceUploadedFile[] }>) => {
    if (!data) return;

    invoiceManager.setInvoice({
      ...data,
      referenceDoc: data.referenceDoc,
      referenceDocId: data.referenceDocId,
      referenceDocFile: data.referenceDocFile,
    }, firms, firmBankAccounts);
    data?.quotation && quotationManager.set('sequential', data?.quotation?.sequential);
    controlManager.setControls({
      isBankAccountDetailsHidden: !data?.invoiceMetaData?.hasBankingDetails,
      isArticleDescriptionHidden: !data?.invoiceMetaData?.showArticleDescription,
      isGeneralConditionsHidden: !data?.invoiceMetaData?.hasGeneralConditions,
      isTaxStampHidden: !data?.invoiceMetaData?.hasTaxStamp,
      isTaxWithholdingHidden: !data?.invoiceMetaData?.hasTaxWithholding
    });

    articleManager.setArticles(data?.articleInvoiceEntries || []);
  }, [firms, firmBankAccounts]);

  // Initialized state
  const { isDisabled, globalReset } = useInitializedState({
    data: invoice || {},
    getCurrentData: React.useCallback(() => ({
      invoice: invoiceManager.getInvoice(),
      articles: articleManager.getArticles(),
      controls: controlManager.getControls(),
    }), [invoiceManager, articleManager, controlManager]),
    setFormData: setInvoiceData,
    resetData: React.useCallback(() => {
      invoiceManager.reset();
      articleManager.reset();
      controlManager.reset();
    }, [invoiceManager, articleManager, controlManager]),
    loading: fetching
  });
  //update invoice mutator
  const { mutate: updateInvoice, isPending: isUpdatingPending } = useMutation({
    mutationFn: (data: { invoice: UpdateBuyingInvoiceDto; files: File[] }) =>
      api.buyingInvoice.update(data.invoice, data.files),
    onSuccess: async() => {
      toast.success('Facture modifié avec succès');
      setInitialSeq(invoiceManager.sequential)
      setInitialDueDate(invoiceManager.dueDate)
      globalReset();
      router.push('/buying/invoices');

    },
    onError: (error) => {
      const message = getErrorMessage(
        'invoicing',
        error,
        'Erreur lors de la modification de Facture'
      );
      toast.error(message);
    }
  });
  //update handler
  const onSubmit = async (status: BUYING_INVOICE_STATUS) => {
    const articlesDto: BuyingArticleInvoiceEntry[] = articleManager.getArticles()?.map((article) => ({
      article: {
        title: article?.article?.title,
        description: controlManager.isArticleDescriptionHidden ? '' : article?.article?.description
      },
      quantity: article?.quantity || 0,
      unit_price: article?.unit_price || 0,
      discount: article?.discount || 0,
      discount_type:
        article?.discount_type === 'PERCENTAGE' ? DISCOUNT_TYPE.PERCENTAGE : DISCOUNT_TYPE.AMOUNT,
      taxes: article?.articleInvoiceEntryTaxes?.map((entry) => entry?.tax?.id) || []
    }));
    const invoice: UpdateBuyingInvoiceDto = {
      id: invoiceManager?.id,
      sequential: invoiceManager?.sequential,
      date: invoiceManager?.date?.toString(),
      dueDate: invoiceManager?.dueDate?.toString(),
      object: invoiceManager?.object,
      cabinetId: invoiceManager?.firm?.cabinetId,
      firmId: invoiceManager?.firm?.id,
      interlocutorId: invoiceManager?.interlocutor?.id,
      currencyId: invoiceManager?.currency?.id,
      bankAccountId: !controlManager?.isBankAccountDetailsHidden
        ? invoiceManager?.bankAccount?.id
        : undefined,
      status,
      generalConditions: !controlManager.isGeneralConditionsHidden
        ? invoiceManager?.generalConditions
        : '',
      notes: invoiceManager?.notes,
      articleInvoiceEntries: articlesDto,
      discount: invoiceManager?.discount,
      discount_type: invoiceManager?.discountType === 'PERCENTAGE'
        ? DISCOUNT_TYPE.PERCENTAGE
        : DISCOUNT_TYPE.AMOUNT,
      quotationId: invoiceManager?.quotationId,
      taxStampId: invoiceManager?.taxStampId,
      taxWithholdingId: invoiceManager?.taxWithholdingId,
      invoiceMetaData: {
        showArticleDescription: !controlManager?.isArticleDescriptionHidden,
        hasBankingDetails: !controlManager.isBankAccountDetailsHidden,
        hasGeneralConditions: !controlManager.isGeneralConditionsHidden,
        hasTaxStamp: !controlManager.isTaxStampHidden,
        hasTaxWithholding: !controlManager.isTaxWithholdingHidden
      },
      referenceDocId: invoiceManager.referenceDocId,
      referenceDocFile: invoiceManager.referenceDocFile,

      uploads: invoiceManager.uploadedFiles.filter((u) => !!u.upload).map((u) => u.upload),
      totalRetained: undefined
    };

    const validation = await api.buyingInvoice.validate(invoice);
    if (validation.message) {
      toast.error(validation.message, { position: validation.position || 'bottom-right' });
    } else {
      updateInvoice({
        invoice,
        files: invoiceManager.uploadedFiles.filter((u) => !u.upload).map((u) => u.file)
      });
    }
  };

    const handleConfirm = useCallback(async () => {
      if (invoiceManager.id) {
        await api.buyingInvoice.remove(invoiceManager.id);
        globalReset();
      }
    }, [invoiceManager, globalReset]);

      const { showDialog, confirmLeave, cancelLeave } = useWarnOnLeave(
        !isDisabled || initialDueDate===null ||  initialSeq===null, 
        initialDueDate===null  ||  initialSeq===null? handleConfirm : undefined
      );



  //component representation
  if (debounceFetching) return <Spinner className="h-screen" />;
  return (
    <>
    
    <LeaveWarningDialog
         open={showDialog}
         onConfirmLeave={confirmLeave}
         onCancelLeave={cancelLeave}
         updateType={initialDueDate===null ?'toInvoice':  initialSeq===null?'duplicate':'simple'}
    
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
                  <span className='text-md font-bold'>{tInvoicing('invoice.attributes.status')} :</span>
                  <span className='text-md font-extrabold text-gray-500 ml-2 mr-1'>{tInvoicing(invoiceManager.status)}</span>
                </div>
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
                      <BuyingInvoiceControlSection
                  status={invoiceManager.status}
                  isDataAltered={isDisabled}
                  bankAccounts={firmBankAccounts}
                  currencies={currencies}
                  quotations={quotations}
                  payments={invoice?.payments || []}
                  taxWithholdings={taxWithholdings}
                  handleSubmit={() => onSubmit(invoiceManager.status)}
                  handleSubmitDraft={() => onSubmit(BUYING_INVOICE_STATUS.Draft)}
                  handleSubmitValidated={() => onSubmit(BUYING_INVOICE_STATUS.Validated)}
                  loading={debounceFetching}
                  reset={globalReset}
                  edit={editMode}
                  haveSeq={initialSeq!==null}

                />
                      </div>
                    </ScrollArea>
                  </SheetContent>
                </Sheet>
                </div>
              }
                {/* Reference Document */}
                <InvoiceGeneralInformation
                  className="mb-5"
                  firms={firms}
                  edit={editMode}
                  loading={debounceFetching}
                />
                {/* Article Management */}
                <InvoiceArticleManagement
                  className="my-5"
                  taxes={taxes}
                  edit={editMode}
                  isArticleDescriptionHidden={controlManager.isArticleDescriptionHidden}
                  loading={debounceFetching}
                />
                {/* File Upload & Notes */}
                <InvoiceExtraOptions edit={editMode}/>
                {/* Other Information */}
                <div className="flex gap-10 m-5">
                  <InvoiceGeneralConditions
                    className="flex flex-col w-2/3 my-auto"
                    isPending={debounceFetching}
                    hidden={controlManager.isGeneralConditionsHidden}
                    defaultCondition={defaultCondition}
                    edit={editMode}
                  />
                  <div className="w-1/3 my-auto">
                    {/* Final Financial Information */}
                    <InvoiceFinancialInformation
                      subTotal={invoiceManager.subTotal}
                      status={invoiceManager.status}
                      currency={invoiceManager.currency}
                      taxes={taxes.filter((tax) => !tax.isRate)}
                      taxWithholdings={taxWithholdings}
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
            <Card className="border-0">
              <CardContent className="p-5">
                <BuyingInvoiceControlSection
                  status={invoiceManager.status}
                  isDataAltered={isDisabled}
                  bankAccounts={firmBankAccounts}
                  currencies={currencies}
                  quotations={quotations}
                  payments={invoice?.payments || []}
                  taxWithholdings={taxWithholdings}
                  handleSubmit={() => onSubmit(invoiceManager.status)}
                  handleSubmitDraft={() => onSubmit(BUYING_INVOICE_STATUS.Draft)}
                  handleSubmitValidated={() => onSubmit(BUYING_INVOICE_STATUS.Validated)}
                  loading={debounceFetching}
                  reset={globalReset}
                  edit={editMode}
                  haveSeq={initialSeq!==null}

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
