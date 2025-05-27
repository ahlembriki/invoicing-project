import React from 'react';
import { api } from '@/api';
import { BankAccount, Currency } from '@/types';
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
import { useQuotationManager } from '@/components/buying/quotation/hooks/useQuotationManager';
import { AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { QuotationDuplicateDialog } from '../dialogs/QuotationDuplicateDialog';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from '@/utils/errors';
import { useRouter } from 'next/router';
import { QuotationDeleteDialog } from '../dialogs/QuotationDeleteDialog';
import { useQuotationControlManager } from '../hooks/useQuotationControlManager';
import { QuotationActionDialog } from '../dialogs/QuotationActionDialog';
import { useQuotationArticleManager } from '../hooks/useQuotationArticleManager';
import { QUOTATION_LIFECYCLE_ACTIONS } from '@/constants/buying-quotation.lifecycle';
import { QuotationInvoiceDialog } from '../dialogs/QuotationInvoiceDialog';
import { QuotationInvoiceList } from './QuotationInvoiceList';
import { UneditableInput } from '@/components/ui/uneditable/uneditable-input';
import { BUYING_QUOTATION_STATUS, DuplicateBuyingQuotationDto } from '@/types/quotations/buying-quotation';
import { BuyingInvoice } from "@/types/invoices/buying-invoice";
import { useHasPermissions } from '@/hooks/other/useHasPermissions';
import { PERMISSIONS } from '@/types/enums/permissions';
import { has } from 'lodash';
import useFirmBankAccount from '@/hooks/content/useFirmBankAccount';
import { FirmBankAccount } from '@/types/firm-bank-account';
import { AxiosError } from 'axios';
interface BuyingQuotationLifecycle {
  label: string;
  key: string;
  variant: 'default' | 'outline';
  icon: React.ReactNode;
  onClick?: () => void;
  loading: boolean;
  when: {
    membership: 'IN' | 'OUT';
    set: (BUYING_QUOTATION_STATUS | undefined)[];
  };
}

interface QuotationControlSectionProps {
  className?: string;
  status?: BUYING_QUOTATION_STATUS;
  isDataAltered?: boolean;
  currencies: Currency[];
  invoices: BuyingInvoice[];
  handleSubmit?: () => void;
  handleSubmitDraft: () => void;
  handleSubmitValidated: () => void;
  reset: () => void;
  refetch?: () => void;
  loading?: boolean;
  edit?: boolean;
  haveSeq?: boolean;
  mobile?: boolean;

}

export const QuotationControlSection = ({
  className,
  status = undefined,
  isDataAltered,
  currencies,
  invoices,
  handleSubmit,
  handleSubmitDraft,
  handleSubmitValidated,
  reset,
  refetch,
  loading,
  edit = true,
  haveSeq = true,
  mobile = false,

}: QuotationControlSectionProps) => {
  const router = useRouter();
  const { t: tInvoicing } = useTranslation('invoicing');
  const { t: tCommon } = useTranslation('common');
  const { t: tCurrency } = useTranslation('currency');

  const quotationManager = useQuotationManager();
  const controlManager = useQuotationControlManager();
  const articleManager = useQuotationArticleManager();

  //action dialog
  const [actionDialog, setActionDialog] = React.useState<boolean>(false);
  const [actionName, setActionName] = React.useState<string>();
  const [action, setAction] = React.useState<() => void>(() => { });

  const { firmBankAccounts, isFetchFirmBankAccountsPending } = useFirmBankAccount(true, quotationManager?.firm?.id);

  React.useEffect(() => {
    if (quotationManager?.bankAccount && quotationManager?.firm?.id) {
      const isValidAccount = firmBankAccounts.some(
        acc => acc.id === quotationManager.bankAccount?.id
      );

      if (!isValidAccount) {
        quotationManager.set('bankAccount', null);
      }
    }
  }, [quotationManager?.firm?.id, firmBankAccounts]);

  //Download Quotation
  const { mutate: downloadQuotation } = useMutation({
    mutationFn: (data: { id: number }) =>
      api.buyingQuotation.download(data.id),
    onSuccess: () => {
      toast.success(tInvoicing('quotation.action_download_success'));
    },
    onError: (error: AxiosError<any>) => {
      toast.error(
        getErrorMessage({
          error,
          namespace: 'invoicing',
          fallbackKey: 'quotation.action_download_failure',
          t: tInvoicing
        })
      );
    }
  });

  //duplicate dialog
  const [duplicateDialog, setDuplicateDialog] = React.useState(false);

  //Duplicate Quotation
  const { mutate: duplicateQuotation, isPending: isDuplicationPending } = useMutation({
    mutationFn: (duplicateQuotationDto: DuplicateBuyingQuotationDto) =>
      api.buyingQuotation.duplicate(duplicateQuotationDto),
    onSuccess: async (data) => {
      toast.success(tInvoicing('quotation.action_duplicate_success'));
      reset()
      await router.push(`/buying/quotation/${data.id}/edit`);
      setDuplicateDialog(false);
    },
    onError: (error: AxiosError<any>) => {
      toast.error(
        getErrorMessage({
          error,
          namespace: 'invoicing',
          fallbackKey: 'quotation.action_duplicate_failure',
          t: tInvoicing
        })
      );
    }
  });

  //delete dialog
  const [deleteDialog, setDeleteDialog] = React.useState(false);

  //Delete Quotation
  const { mutate: removeQuotation, isPending: isDeletePending } = useMutation({
    mutationFn: (id: number) => api.buyingQuotation.remove(id),
    onSuccess: async () => {
      toast.success(tInvoicing('quotation.action_remove_success'));
      reset()
      await router.push('/buying/quotations');
    },
    onError: (error: AxiosError<any>) => {
      toast.error(
        getErrorMessage({
          error,
          namespace: 'invoicing',
          fallbackKey: 'quotation.action_remove_failure',
          t: tInvoicing
        })
      );
    }
  });
  //invoice dialog
  const [invoiceDialog, setInvoiceDialog] = React.useState(false);

  //Invoice quotation
  const { mutate: invoiceQuotation, isPending: isInvoicingPending } = useMutation({
    mutationFn: (data: { id?: number; createInvoice: boolean }) =>
      api.buyingQuotation.invoice(data.id, data.createInvoice),
    onSuccess: (data) => {
      toast.success(tInvoicing('quotation.action_invoice_success'));
      reset()
      router.push(`/buying/invoice/${data.invoices[data?.invoices?.length - 1].id}/edit`);
    },
    onError: (error: AxiosError<any>) => {
      toast.error(
        getErrorMessage({
          error,
          namespace: 'invoicing',
          fallbackKey: 'quotation.action_invoice_failure',
          t: tInvoicing
        })
      );
    }
  });
  const buttonsWithHandlers: BuyingQuotationLifecycle[] = [
    {
      ...QUOTATION_LIFECYCLE_ACTIONS.save,
      key: 'save',
      onClick: () => {
        setActionName(tCommon('commands.save'));
        !!handleSubmit &&
          setAction(() => {
            return () => handleSubmit();
          });
        setActionDialog(true);
      },
      loading: false
    },
    {
      ...QUOTATION_LIFECYCLE_ACTIONS.draft,
      key: 'draft',
      onClick: () => {
        setActionName(tCommon('commands.save'));
        !!handleSubmitDraft &&
          setAction(() => {
            return () => handleSubmitDraft();
          });
        setActionDialog(true);
      },
      loading: false
    },
    {
      ...QUOTATION_LIFECYCLE_ACTIONS.validated,
      key: 'validated',
      onClick: () => {
        if (!hasModifyPermission) {
          toast.error(tCommon('403.insufficient_permissions'));
          return;
        }
        setActionName(tCommon('commands.validate'));
        !!handleSubmitValidated &&
          setAction(() => {
            return () => handleSubmitValidated();
          });
        setActionDialog(true);
      },
      loading: false
    },
    {
      ...QUOTATION_LIFECYCLE_ACTIONS.invoiced,
      key: 'to_invoice',
      onClick: () => {
        if (!hasInvoicePermission) {
          toast.error(tCommon('403.insufficient_permissions'));
          return;
        }
        setInvoiceDialog(true);
      },
      loading: false
    },
    {
      ...QUOTATION_LIFECYCLE_ACTIONS.duplicate,
      key: 'duplicate',
      onClick: () => {
        if (!hasDuplicatePermission) {
          toast.error(tCommon('403.insufficient_permissions'));
          return;
        }
        setDuplicateDialog(true);
      },
      loading: false
    },
    {
      ...QUOTATION_LIFECYCLE_ACTIONS.download,
      key: 'download',
      onClick: () => {
        quotationManager?.id && downloadQuotation({ id: quotationManager?.id })

      },
      loading: false
    },
    {
      ...QUOTATION_LIFECYCLE_ACTIONS.modify,
      key: 'modify',
      onClick: async () => {
        if (!hasModifyPermission) {
          toast.error(tCommon('403.insufficient_permissions'));
          return;
        }
        reset()
        await router.push(`/buying/quotation/${quotationManager.id}/edit`);
      },
      loading: false
    },
    {
      ...QUOTATION_LIFECYCLE_ACTIONS.delete,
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
      ...QUOTATION_LIFECYCLE_ACTIONS.exit,
      key: 'exit',
      onClick: async () => {
        reset()
        await router.push('/buying/quotations');
      },
      loading: false
    },
    {
      ...QUOTATION_LIFECYCLE_ACTIONS.reset,
      key: 'reset',
      onClick: () => {
        setActionName(tCommon('commands.initialize'));
        !!reset &&
          setAction(() => {
            return () => reset();
          });
        setActionDialog(true);
      },
      loading: false
    },
  ];
  const hasModifyPermission = useHasPermissions([PERMISSIONS.BUYING_QUOTATION_UPDATE]);
  const hasDuplicatePermission = useHasPermissions([PERMISSIONS.BUYING_QUOTATION_CREATE, PERMISSIONS.BUYING_QUOTATION_UPDATE]);
  const hasDeletePermission = useHasPermissions([PERMISSIONS.BUYING_QUOTATION_DELETE]);
  const hasInvoicePermission = useHasPermissions([
    PERMISSIONS.BUYING_INVOICE_CREATE,
    PERMISSIONS.BUYING_INVOICE_UPDATE,
    PERMISSIONS.BUYING_QUOTATION_UPDATE]);

  const shouldDisplayButton = (key: string, display: boolean): boolean => {
    switch (key) {
      case 'save': return display && edit;
      case 'draft': return display;
      case 'validated': return display;
      case 'to_invoice': return display && haveSeq;
      case 'duplicate': return display && haveSeq;
      case 'download': return display && haveSeq;
      case 'modify': return display && !edit;
      case 'delete': return display && haveSeq;
      case 'exit': return display && edit && !haveSeq;
      case 'reset': return display && edit;

      default:
        return false;
    }
  };

  const sequential = quotationManager.sequential;
  return (
    <>
      <QuotationActionDialog
        id={quotationManager?.id || 0}
        sequential={sequential}
        action={actionName}
        open={actionDialog}
        callback={action}
        isCallbackPending={loading}
        onClose={() => setActionDialog(false)}
      />
      <QuotationDuplicateDialog
        id={quotationManager?.id || 0}
        sequential={sequential}
        open={duplicateDialog}
        duplicateQuotation={(includeFiles: boolean) => {
          quotationManager?.id &&
            duplicateQuotation({
              id: quotationManager?.id,
              includeFiles: includeFiles
            });
        }}
        isDuplicationPending={isDuplicationPending}
        onClose={() => setDuplicateDialog(false)}
      />

      <QuotationDeleteDialog
        id={quotationManager?.id || 0}
        sequential={sequential}
        open={deleteDialog}
        deleteQuotation={() => {
          quotationManager?.id && removeQuotation(quotationManager?.id);
        }}
        isDeletionPending={isDeletePending}
        onClose={() => setDeleteDialog(false)}
      />
      <QuotationInvoiceDialog
        id={quotationManager?.id || 0}
        status={quotationManager?.status}
        sequential={sequential}
        open={invoiceDialog}
        isInvoicePending={isInvoicingPending}
        invoice={(id: number, createInvoice: boolean) => {
          invoiceQuotation({ id, createInvoice });
        }}
        onClose={() => setInvoiceDialog(false)}
      />
      <div className={cn(className, mobile ? 'p-2' : 'border-b')}>
        <div className="flex flex-col overflow-hidden border-b w-full gap-2 pb-5">
          {/* quotation status */}
          {status && (
            <Label className="text-base my-2 text-center">
              <span className="font-bold">{tInvoicing('quotation.attributes.status')} :</span>
              <span className="font-extrabold text-gray-500 ml-2 mr-1">{tInvoicing(status)}</span>
              {status === BUYING_QUOTATION_STATUS.Invoiced && invoices?.length != 0 && (
                <span className="font-extrabold text-gray-500">({invoices?.length})</span>
              )}
            </Label>
          )}
          {/* quotation lifecycle actions */}
          {buttonsWithHandlers.map((lifecycle: BuyingQuotationLifecycle) => {
            const idisplay = lifecycle.when?.set?.includes(status);
            const display = lifecycle.when?.membership == 'IN' ? idisplay : !idisplay;
            const disabled = isDataAltered && (lifecycle.key === 'save' || lifecycle.key === 'reset');
            if (shouldDisplayButton(lifecycle.key, display))
              return (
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
          }
          )
          }
        </div>
        {/* Invoice list */}
        {status === BUYING_QUOTATION_STATUS.Invoiced && invoices.length != 0 && (
          <QuotationInvoiceList className="border-b" invoices={invoices} />
        )}
        <div className={cn('w-full mt-5 border-b')}>
          {/* bank account choices */}
          {!controlManager.isBankAccountDetailsHidden && !isFetchFirmBankAccountsPending && (
            <React.Fragment>
              {firmBankAccounts.length == 0 ? (
                <div>
                  <h1 className="font-bold">{tInvoicing('controls.bank_details')}</h1>
                  <Label className="flex p-5 items-center justify-center gap-2 underline ">
                    <AlertCircle />
                    {tInvoicing('controls.no_bank_accounts')}
                  </Label>
                </div>
              ) :
                (edit ? (

                  <div>
                    <h1 className="font-bold">{tInvoicing('controls.bank_details')}</h1>
                    <div className="my-5">
                      <SelectShimmer isPending={loading}>
                        <Select
                          disabled={!quotationManager?.firm?.id}
                          key={`bankAccount-${quotationManager?.firm?.id}`}
                          onValueChange={(e) =>
                            quotationManager.set(
                              'bankAccount',
                              firmBankAccounts.find((account) => account.id == parseInt(e))
                            )
                          }
                          value={quotationManager?.bankAccount?.id?.toString()}>
                          <SelectTrigger className="mty1 w-full">
                            <SelectValue
                              placeholder={tInvoicing('controls.bank_select_placeholder')}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {firmBankAccounts?.map((account: FirmBankAccount) => {
                              return (
                                <SelectItem key={account.id} value={account?.id?.toString() || ''}>
                                  <span className="font-bold">{account?.name}</span> - (
                                  {account?.currency?.code && tCurrency(account?.currency?.code)}(
                                  {account?.currency?.symbol})
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </SelectShimmer>
                    </div>
                  </div>
                ) : (
                  <UneditableInput
                    className="font-bold my-4"
                    value={
                      quotationManager.bankAccount ? `${quotationManager.bankAccount.name} - ${quotationManager.bankAccount?.currency?.code && tCurrency(quotationManager.bankAccount?.currency?.code)} ${quotationManager.bankAccount?.currency?.symbol}`
                        : tInvoicing('controls.no_bank_account_selected')
                    }
                  />
                )
                )
              }
            </React.Fragment>

          )}

          {/* currency choices */}
          <h1 className="font-bold">{tInvoicing('controls.currency_details')}</h1>
          {edit ? (
            <div>
              {currencies.length != 0 && (
                <div className="my-5">
                  <SelectShimmer isPending={loading}>
                    <Select
                      key={quotationManager.currency?.id || 'currency'}
                      onValueChange={(e) => {
                        quotationManager.set(
                          'currency',
                          currencies.find((currency) => currency.id == parseInt(e))
                        );
                      }}
                      defaultValue={quotationManager?.currency?.id?.toString() || ''}>
                      <SelectTrigger className="mty1 w-full">
                        <SelectValue
                          placeholder={tInvoicing('controls.currency_select_placeholder')}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies?.map((currency: Currency) => {
                          return (
                            <SelectItem key={currency.id} value={currency?.id?.toString() || ''}>
                              {currency?.code && tCurrency(currency?.code)} ({currency.symbol})
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </SelectShimmer>
                </div>
              )}
            </div>
          ) : (
            <UneditableInput
              className="font-bold my-4"
              value={
                quotationManager.currency &&
                `${quotationManager.currency?.code && tCurrency(quotationManager.currency?.code)} (${quotationManager?.currency?.symbol})`
              }
            />
          )}

        </div>
        <div className="w-full py-5">
          <h1 className="font-bold">{tInvoicing('controls.include_on_quotation')}</h1>
          <div className="flex w-full items-center mt-1">
            {/* bank details switch */}
            <Label className="w-full">{tInvoicing('controls.bank_details')}</Label>
            <div className="w-full m-1 text-right">
              <Switch
                disabled={!edit}
                onClick={() => {
                  controlManager.set(
                    'isBankAccountDetailsHidden',
                    !controlManager.isBankAccountDetailsHidden
                  );
                  quotationManager.set('bankAccount', null);
                }}
                {...{ checked: !controlManager.isBankAccountDetailsHidden }}
              />
            </div>
          </div>
          {/* article description switch */}
          <div className="flex w-full items-center mt-1">
            <Label className="w-full">{tInvoicing('controls.article_description')}</Label>
            <div className="w-full m-1 text-right">
              <Switch
                disabled={!edit}
                onClick={() => {
                  articleManager.removeArticleDescription();
                  controlManager.set(
                    'isArticleDescriptionHidden',
                    !controlManager.isArticleDescriptionHidden
                  );
                }}
                {...{ checked: !controlManager.isArticleDescriptionHidden }}
              />
            </div>
          </div>

          {/* general condition switch */}
          <div className="flex w-full items-center mt-1">
            <Label className="w-full">{tInvoicing('quotation.attributes.general_condition')}</Label>
            <div className="w-full m-1 text-right">
              <Switch
                disabled={!edit}
                onClick={() => {
                  quotationManager.set('generalConditions', '');
                  controlManager.set(
                    'isGeneralConditionsHidden',
                    !controlManager.isGeneralConditionsHidden
                  );
                }}
                {...{ checked: !controlManager.isGeneralConditionsHidden }}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
