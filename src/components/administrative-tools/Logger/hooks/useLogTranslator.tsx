import { Log } from '@/types';
import useUser from '../../../../hooks/content/useUser';
import { EVENT_TYPE } from '@/types/enums/event-types';;
import { Trans } from '@/components/Trans';
import { api } from '@/api';
import { useQuery } from '@tanstack/react-query';

export const useLogTranslator = (log: Log) => {
  const { user } = useUser(log.userId);
  const logInfo=log.logInfo;

  //condition Related entity
  //--------------------------------------------------User
  //Regular
  const crUser = [
    EVENT_TYPE.USER_CREATED,
    EVENT_TYPE.USER_UPDATED,
    EVENT_TYPE.USER_DELETED
  ].includes(log.event!);

  const User  = crUser && logInfo

  //Activated/Deactivated
  const crUserActivated = [
    EVENT_TYPE.USER_ACTIVATED,
    EVENT_TYPE.USER_DEACTIVATED,
  ].includes(log.event!);

  const AcitivatedUser  = crUserActivated && logInfo



  //---------------------------------------------------Role
  //Regular
  const crRole = [
    EVENT_TYPE.ROLE_CREATED,
    EVENT_TYPE.ROLE_UPDATED,
    EVENT_TYPE.ROLE_DELETED
  ].includes(log.event!);

  //Duplicated


  const Role  = crRole && logInfo
  const crRoleDuplicated = [
    EVENT_TYPE.ROLE_DUPLICATED
  ].includes(log.event!);

  const DuplicatedRole  = crRoleDuplicated && logInfo

  //---------------------------------------------------Firm
  const crFirm = [
    EVENT_TYPE.FIRM_CREATED,
    EVENT_TYPE.FIRM_UPDATED,
    EVENT_TYPE.FIRM_DELETED
  ].includes(log.event!);

  const Firm  = crFirm && logInfo

  //---------------------------------------------------Interlocutotr
  //Regular
  const crInterlocutor = [
    EVENT_TYPE.INTERLOCUTOR_CREATED,
    EVENT_TYPE.INTERLOCUTOR_UPDATED,
    EVENT_TYPE.INTERLOCUTOR_DELETED
  ].includes(log.event!);

  const Interlocutor  = crInterlocutor && logInfo

  //Promoted
  const crInterlocutorPromoted = [EVENT_TYPE.INTERLOCUTOR_PROMOTED].includes(log.event!);
  const PromotedInterlocutor  = crInterlocutorPromoted && logInfo

  //Associated
  const crInterlocutorAssociated = [EVENT_TYPE.INTERLOCUTOR_ASSOCIATED,EVENT_TYPE.INTERLOCUTOR_UNASSOCIATED].includes(log.event!);
  const AssociatedInterlocutor  = crInterlocutorAssociated && logInfo


  //---------------------------------------------------Selling Quotation
  //Regular
  const crQuotation = [
    EVENT_TYPE.SELLING_QUOTATION_CREATED,
    EVENT_TYPE.SELLING_QUOTATION_UPDATED,
    EVENT_TYPE.SELLING_QUOTATION_DELETED,
    EVENT_TYPE.SELLING_QUOTATION_PRINTED
  ].includes(log.event!);
  const SellingQuotation  = crQuotation && logInfo

  //Invoiced
  const crQuotationInvoiced = [EVENT_TYPE.SELLING_QUOTATION_INVOICED].includes(log.event!);
  const InvoicedSellingQuotation  = crQuotationInvoiced && logInfo

  //Duplicated
  const crQuotationDuplicated = [EVENT_TYPE.SELLING_QUOTATION_DUPLICATED].includes(log.event!);
  const DuplicatedSellingQuotation  = crQuotationDuplicated && logInfo


  //---------------------------------------------------Buying Quotation
  //Regular
  const crBuyingQuotation = [
    EVENT_TYPE.BUYING_QUOTATION_CREATED,
    EVENT_TYPE.BUYING_QUOTATION_UPDATED,
    EVENT_TYPE.BUYING_QUOTATION_DELETED,
    EVENT_TYPE.BUYING_QUOTATION_PRINTED
  ].includes(log.event!);
  const BuyingQuotation  = crBuyingQuotation && logInfo

  //Invoiced
  const crBuyingQuotationInvoiced = [EVENT_TYPE.BUYING_QUOTATION_INVOICED].includes(log.event!);
  const InvoicedBuyingQuotation  = crBuyingQuotationInvoiced && logInfo
  const { data: NewInvoicedBuyingQuotation, isLoading } = useQuery({
    queryKey: ['buyingDuplicatQuotation', InvoicedBuyingQuotation?.invoiceId],
    queryFn: () =>
    api.buyingInvoice.findOne(InvoicedBuyingQuotation.invoiceId),
    enabled: !!InvoicedBuyingQuotation?.invoiceId,
  });

  //Duplicated
  const crBuyingQuotationDuplicated = [EVENT_TYPE.BUYING_QUOTATION_DUPLICATED].includes(log.event!);
  const DuplicatedBuyingQuotation  = crBuyingQuotationDuplicated && logInfo
  const { data: NewDuplicateBuyingQuotation, isLoading:isDuplicateLoading } = useQuery({
    queryKey: ['buyingDuplicatQuotation', DuplicatedBuyingQuotation?.duplicateId],
    queryFn: () =>
    api.buyingQuotation.findOne(DuplicatedBuyingQuotation.duplicateId),
    enabled: !!DuplicatedBuyingQuotation?.duplicateId,
  });
  //---------------------------------------------------Selling Invoice
  const crInvoice = [
    EVENT_TYPE.SELLING_INVOICE_CREATED,
    EVENT_TYPE.SELLING_INVOICE_UPDATED,
    EVENT_TYPE.SELLING_INVOICE_DELETED,
    EVENT_TYPE.SELLING_INVOICE_PRINTED,
  ].includes(log.event!);
 
  const SellingInvoice  = crInvoice && logInfo

  //Duplicated
  const crInvoiceDuplicated = [EVENT_TYPE.SELLING_INVOICE_DUPLICATED].includes(log.event!);
  const DuplicatedSellingInvoice  = crInvoiceDuplicated && logInfo



  //---------------------------------------------------Buying Invoice
  const crBuyingInvoice = [
    EVENT_TYPE.BUYING_INVOICE_CREATED,
    EVENT_TYPE.BUYING_INVOICE_UPDATED,
    EVENT_TYPE.BUYING_INVOICE_DELETED,
    EVENT_TYPE.BUYING_INVOICE_PRINTED,
  ].includes(log.event!);
  const BuyingInvoice  = crBuyingInvoice && logInfo


  //Duplicated
  const crBuyingInvoiceDuplicated = [EVENT_TYPE.BUYING_INVOICE_DUPLICATED].includes(log.event!);
  const DuplicatedBuyingInvoice  = crBuyingInvoiceDuplicated && logInfo
  const { data: NewDuplicateBuyingInvoice, isLoading:isInvoiceLoading } = useQuery({
    queryKey: ['buyingInvoice', DuplicatedBuyingInvoice?.duplicateId],
    queryFn: () =>
      DuplicatedBuyingInvoice
        ? api.buyingInvoice.findOne(DuplicatedBuyingInvoice.duplicateId)
        : Promise.resolve(null),
    enabled: !!DuplicatedBuyingInvoice?.duplicateId,
  });

  //---------------------------------------------------Selling Payment
  const crPayment = [
    EVENT_TYPE.SELLING_PAYMENT_CREATED,
    EVENT_TYPE.SELLING_PAYMENT_UPDATED,
    EVENT_TYPE.SELLING_PAYMENT_DELETED,
    EVENT_TYPE.SELLING_PAYEMENT_PRINTED
  ].includes(log.event!);

  const SellingPayment  = crPayment && logInfo

  
  //---------------------------------------------------Buying Payment
  const crBuyingPayment = [
    EVENT_TYPE.BUYING_PAYMENT_CREATED,
    EVENT_TYPE.BUYING_PAYMENT_UPDATED,
    EVENT_TYPE.BUYING_PAYMENT_DELETED,
    EVENT_TYPE.BUYING_PAYEMENT_PRINTED
  ].includes(log.event!);
  const BuyingPayment  = crBuyingPayment && logInfo


  //----------------------------------------------------Activity
  const crActivity = [
    EVENT_TYPE.ACTIVITY_CREATED,
    EVENT_TYPE.ACTIVITY_UPDATED,
    EVENT_TYPE.ACTIVITY_DELETED
  ].includes(log.event!);
  const Activity  = crActivity && logInfo

  //----------------------------------------------------Bank Account
  const crBankAccount = [
    EVENT_TYPE.BANK_ACCOUNT_CREATED,
    EVENT_TYPE.BANK_ACCOUNT_UPDATED,
    EVENT_TYPE.BANK_ACCOUNT_DELETED
  ].includes(log.event!);
  const BankAccount  = crBankAccount && logInfo


  //----------------------------------------------------Firm Bank Account
  const crFirmBankAccount = [
    EVENT_TYPE.FIRM_BANK_ACCOUNT_CREATED,
    EVENT_TYPE.FIRM_BANK_ACCOUNT_UPDATED,
    EVENT_TYPE.FIRM_BANK_ACCOUNT_DELETED
  ].includes(log.event!);
  const FirmBankAccount  = crFirmBankAccount && logInfo

  //----------------------------------------------------Payment Condition
  const crPaymentCondition = [
    EVENT_TYPE.PAYMENT_CONDITION_CREATED,
    EVENT_TYPE.PAYMENT_CONDITION_UPDATED,
    EVENT_TYPE.PAYMENT_CONDITION_DELETED,

  ].includes(log.event!);
  const PaymentCondition  = crPaymentCondition && logInfo

    //----------------------------------------------------Tax Withholding
    const crTaxWithholding= [
      EVENT_TYPE.TAX_WITHHOLDING_CREATED,
      EVENT_TYPE.TAX_WITHHOLDING_UPDATED,
      EVENT_TYPE.TAX_WITHHOLDING_DELETED

    ].includes(log.event!);
    const TaxWithholding = crTaxWithholding&& logInfo

    //----------------------------------------------------Tax 
    const crTax= [
      EVENT_TYPE.TAX_CREATED,
      EVENT_TYPE.TAX_UPDATED,
      EVENT_TYPE.TAX_DELETED

    ].includes(log.event!);
    const Tax = crTax&& logInfo


  //Logic ------------------------------------------------------------------------------------------

  //---------------------------------User
  if (crUser) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          user_name: User?.username,
          username: user?.username
        }}
      />
    );
  }
  else if (crUserActivated) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          user_name: AcitivatedUser?.username,
          username: user?.username
        }}
      />
    );
  }
  //---------------------------------Role
  else if (crRole) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          role_label: Role?.label,
          username: user?.username
        }}
        />
    );
  }
  else if (crRoleDuplicated) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          role_label: DuplicatedRole?.role_label,
          duplicate_label: DuplicatedRole?.duplicate_label,
          username: user?.username
        }}
        />
    );
  }
//---------------------------------Firm
  else if (crFirm)
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          firm_name: Firm?.firm_name,
          username: user?.username
        }}
      />
    );
  //--------------------------------Interlocutor
  else if (crInterlocutor) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          firm_name: Interlocutor?.firm_name,
          interlocutor: `${Interlocutor?.name} ${Interlocutor?.surname}`,
          username: user?.username
        }}
      />
    );
  } else if (crInterlocutorPromoted) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          firm_name: PromotedInterlocutor?.firm_name,
          promoted: `${PromotedInterlocutor?.promoted_name} ${PromotedInterlocutor?.promoted_surname}`,
          demoted: `${PromotedInterlocutor?.demoted_name} ${PromotedInterlocutor?.demoted_surname}`,
          username: user?.username
        }}
      
      />
    );
  }
  else if (crInterlocutorAssociated) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          firm_name: AssociatedInterlocutor?.firm_name,
          interlocutor: `${AssociatedInterlocutor?.interlocutor_name} ${AssociatedInterlocutor?.interlocutor_surname}`,
          username: user?.username
        }}
      
      />
    );
  }
  //------------------------Selling Quotation
  else if (crQuotation) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          quotation_seq: SellingQuotation?.sequential,
          username: user?.username
        }}
      />
    );
  } else if (crQuotationInvoiced) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}${!log.logInfo.invoiceId ? '_marked' : ''}`}
        values={{
          quotation_seq: InvoicedSellingQuotation?.quotation_sequential,
          invoice_seq: InvoicedSellingQuotation?.invoice_sequential,
          username: user?.username
        }}
      />
    );
  } else if (crQuotationDuplicated) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          quotation_seq: DuplicatedSellingQuotation?.quotation_sequential,
          duplicate_seq: DuplicatedSellingQuotation?.duplicate_sequential,
          username: user?.username
        }}
      />
    );
  }
  //--------------------Buying Quotation
  else if (crBuyingQuotation) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          quotation_seq: BuyingQuotation?.sequential,
          username: user?.username
        }}
      />
    );
  } else if (crBuyingQuotationInvoiced) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}${!log.logInfo.invoiceId ? '_marked' : ''}`}
        values={{
          quotation_seq: InvoicedBuyingQuotation?.quotation_sequential,
          invoice_seq: NewInvoicedBuyingQuotation?.sequential,
          username: user?.username
        }}
      />
    );
  } else if (crBuyingQuotationDuplicated) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          quotation_seq: DuplicatedBuyingQuotation?.sequential,
          duplicate_seq: NewDuplicateBuyingQuotation && NewDuplicateBuyingQuotation?.sequential,
          username: user?.username
        }}
      />
    );
  }
  //----------------------- Selling Invoice
  else if (crInvoice) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          invoice_seq: SellingInvoice?.sequential,
          username: user?.username
        }}
      />
    );
  } else if (crInvoiceDuplicated) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          invoice_seq: DuplicatedSellingInvoice?.invoice_sequential,
          duplicate_seq: DuplicatedSellingInvoice?.duplicate_sequential,
          username: user?.username
        }}
      />
    );
  }
    //----------------------- Buying Invoice
    else if (crBuyingInvoice) {
      return (
        <Trans
          ns="logger"
          i18nKey={`events.${log.event}`}
          values={{
            invoice_seq: BuyingInvoice?.sequential,
            username: user?.username
          }}
        />
      );
    } else if (crBuyingInvoiceDuplicated) {
      return (
        <Trans
          ns="logger"
          i18nKey={`events.${log.event}`}
          values={{
            invoice_seq: DuplicatedBuyingInvoice?.sequential,
            duplicate_seq: NewDuplicateBuyingInvoice && NewDuplicateBuyingInvoice?.sequential,
            username: user?.username
          }}
         
        />
      );
    } 
      //----------------------- Selling Payment
    else if (crPayment) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          payment_seq: `PAY-${SellingPayment?.id}`,
          username: user?.username
        }}
      />
    );
  } 
  //----------------------- Buying Payment
  else if (crBuyingPayment) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          payment_seq: `PAY-${BuyingPayment?.id}`,
          username: user?.username
        }}
      />
    );
  } 
  //----------------------- Activity
  else if (crActivity) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          activity_label: Activity?.label,
          username: user?.username
        }}
      />
    );
  }
  //----------------------- Bank Account
  else if (crBankAccount) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          rib: BankAccount?.rib,
          username: user?.username
        }}
      />
    );
  }
    //----------------------- Bank Account
    else if (crFirmBankAccount) {
      return (
        <Trans
          ns="logger"
          i18nKey={`events.${log.event}`}
          values={{
            rib: FirmBankAccount?.rib,
            firm_name: FirmBankAccount?.firm_name,
            username: user?.username
          }}
        />
      );
    }
    //---------------------------------Role
  else if (crPaymentCondition) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          label: PaymentCondition?.label,
          username: user?.username
        }}
        />
    );
  }
  //---------------------------------Role
  else if (crTaxWithholding) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          label: TaxWithholding?.label,
          username: user?.username
        }}
        />
    );
  }
  //---------------------------------Role
  else if (crTax) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          label: Tax?.label,
          username: user?.username
        }}
        />
    );
  }
  else
    return (
      <Trans ns="logger" i18nKey={`events.${log.event}`} values={{ username: user?.username }} />
    );
};
