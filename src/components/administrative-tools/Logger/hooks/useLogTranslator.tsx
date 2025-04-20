import { Log } from '@/types';
import useUser from '../../../../hooks/content/useUser';
import { EVENT_TYPE } from '@/types/enums/event-types';
import useFirm from '../../../../hooks/content/useFirm';
import useInterlocutor from '../../../../hooks/content/useInterlocutor';
import useQuotation from '../../../../hooks/content/useQuotation';
import useInvoice from '../../../../hooks/content/useInvoice';
import useRole from '../../../../hooks/content/useRole';
import { Trans } from '@/components/Trans';
import usePayment from '@/hooks/content/usePayement';
import useActivity from '@/hooks/content/useActivity';
import useBuyingQuotation from '@/hooks/content/useBuyingQuotation';
import useBuyingInvoice from '@/hooks/content/useBuyingInvoice';
import useBuyingPayment from '@/hooks/content/useBuyingPayement';

export const useLogTranslator = (log: Log) => {
  const { user } = useUser(log.userId);

  //condition Related entity
  //--------------------------------------------------User
  const crUser = [
    EVENT_TYPE.USER_CREATED,
    EVENT_TYPE.USER_UPDATED,
    EVENT_TYPE.USER_DELETED
  ].includes(log.event!);
  const { user: UserCrUser, isFetchUserPending: isFetchUserPendingCrUser } = useUser(
    log.logInfo?.id,
    crUser
  );

  //---------------------------------------------------Role
  const crRole = [
    EVENT_TYPE.ROLE_CREATED,
    EVENT_TYPE.ROLE_UPDATED,
    EVENT_TYPE.ROLE_DELETED
  ].includes(log.event!);
  const { role: RoleCrRole, isFetchRolePending: isFetchRolePendingCrRole } = useRole(
    log.logInfo?.id,
    crUser
  );

  //---------------------------------------------------Firm
  const crFirm = [
    EVENT_TYPE.FIRM_CREATED,
    EVENT_TYPE.FIRM_UPDATED,
    EVENT_TYPE.FIRM_DELETED
  ].includes(log.event!);
  const { firm: FirmCrFirm, isFetchFirmPending: isFetchFirmPendingCrFirm } = useFirm(
    log.logInfo?.id,
    crFirm
  );

  //---------------------------------------------------Interlocutotr
  //Regular
  const crInterlocutor = [
    EVENT_TYPE.INTERLOCUTOR_CREATED,
    EVENT_TYPE.INTERLOCUTOR_UPDATED,
    EVENT_TYPE.INTERLOCUTOR_DELETED
  ].includes(log.event!);
  const {
    interlocutor: InterlocutorCrInterlocutor,
    isFetchInterlocutorPending: isFetchInterlocutorPendingCrInterlocutor
  } = useInterlocutor(log.logInfo?.id, crInterlocutor);

  //Promoted
  const crInterlocutorPromoted = [EVENT_TYPE.INTERLOCUTOR_PROMOTED].includes(log.event!);
  const {
    interlocutor: promoted,
    isFetchInterlocutorPending: isFetchInterlocutorPendingPromotedCrInterlocutorPromoted
  } = useInterlocutor(log.logInfo?.promoted, crInterlocutorPromoted);
  const {
    interlocutor: demoted,
    isFetchInterlocutorPending: isFetchInterlocutorPendingDemotedCrInterlocutorPromoted
  } = useInterlocutor(log.logInfo?.demoted, crInterlocutorPromoted);
  const {
    firm: FirmCrInterlocutor,
    isFetchFirmPending: isFetchFirmPendingInterlocutorCrInterlocutorPromoted
  } = useFirm(log.logInfo?.firmId, crInterlocutor || crInterlocutorPromoted);

  //---------------------------------------------------Selling Quotation
  //Regular
  const crQuotation = [
    EVENT_TYPE.SELLING_QUOTATION_CREATED,
    EVENT_TYPE.SELLING_QUOTATION_UPDATED,
    EVENT_TYPE.SELLING_QUOTATION_DELETED,
    EVENT_TYPE.SELLING_QUOTATION_PRINTED
  ].includes(log.event!);
  const {
    quotation: QuotationCrQuotation,
    isFetchQuotationPending: isFetchQuotationPendingCrQuotation
  } = useQuotation(log.logInfo?.id, crQuotation);

  //Invoiced
  const crQuotationInvoiced = [EVENT_TYPE.SELLING_QUOTATION_INVOICED].includes(log.event!);
  const {
    quotation: quotationCrQuotationInvoice,
    isFetchQuotationPending: isFetchQuotationPendingCrQuotationInvoiced
  } = useQuotation(log.logInfo?.quotationId, crQuotationInvoiced && !!log.logInfo?.quotationId);
  const {
    invoice: invoiceCrQuotationInvoice,
    isFetchInvoicePending: isFetchInvoicePendingCrInvoiceInvoiced
  } = useInvoice(log.logInfo?.invoiceId, crQuotationInvoiced && !!log.logInfo?.invoiceId);

  //Duplicated
  const crQuotationDuplicated = [EVENT_TYPE.SELLING_QUOTATION_DUPLICATED].includes(log.event!);
  const {
    quotation: originalCrQuotationDuplicated,
    isFetchQuotationPending: isFetchQuotationPendingOriginalCrQuotationDuplicated
  } = useQuotation(log.logInfo?.id, crQuotationDuplicated && !!log.logInfo?.id);
  const {
    quotation: duplicateCrQuotationDuplicated,
    isFetchQuotationPending: isFetchQuotationPendingDuplicateCrQuotationDuplicated
  } = useQuotation(log.logInfo?.duplicateId, crQuotationDuplicated && !!log.logInfo?.duplicateId);



  //---------------------------------------------------Buying Quotation
  //Regular
  const crBuyingQuotation = [
    EVENT_TYPE.BUYING_QUOTATION_CREATED,
    EVENT_TYPE.BUYING_QUOTATION_UPDATED,
    EVENT_TYPE.BUYING_QUOTATION_DELETED,
    EVENT_TYPE.BUYING_QUOTATION_PRINTED
  ].includes(log.event!);
  const {
    quotation: QuotationCrBuyingQuotation,
    isFetchQuotationPending: isFetchQuotationPendingCrBuyingQuotation
  } = useBuyingQuotation(log.logInfo?.id, crBuyingQuotation);

  //Invoiced
  const crBuyingQuotationInvoiced = [EVENT_TYPE.BUYING_QUOTATION_INVOICED].includes(log.event!);
  const {
    quotation: quotationCrBuyingQuotationInvoice,
    isFetchQuotationPending: isFetchQuotationPendingCrBuyingQuotationInvoiced
  } = useBuyingQuotation(log.logInfo?.quotationId, crBuyingQuotationInvoiced && !!log.logInfo?.quotationId);
  const {
    invoice: invoiceCrBuyingQuotationInvoice,
    isFetchInvoicePending: isFetchInvoicePendingCrBuyingInvoiceInvoiced
  } = useBuyingInvoice(log.logInfo?.invoiceId, crBuyingQuotationInvoiced && !!log.logInfo?.invoiceId);

  //Duplicated
  const crBuyingQuotationDuplicated = [EVENT_TYPE.BUYING_QUOTATION_DUPLICATED].includes(log.event!);
  const {
    quotation: originalCrBuyingQuotationDuplicated,
    isFetchQuotationPending: isFetchQuotationPendingOriginalCrBuyingQuotationDuplicated
  } = useBuyingQuotation(log.logInfo?.id, crBuyingQuotationDuplicated && !!log.logInfo?.id);
  const {
    quotation: duplicateCrBuyingQuotationDuplicated,
    isFetchQuotationPending: isFetchQuotationPendingDuplicateCrBuyingQuotationDuplicated
  } = useBuyingQuotation(log.logInfo?.duplicateId, crBuyingQuotationDuplicated && !!log.logInfo?.duplicateId);

  //---------------------------------------------------Selling Invoice
  const crInvoice = [
    EVENT_TYPE.SELLING_INVOICE_CREATED,
    EVENT_TYPE.SELLING_INVOICE_UPDATED,
    EVENT_TYPE.SELLING_INVOICE_DELETED,
    EVENT_TYPE.SELLING_INVOICE_PRINTED,
  ].includes(log.event!);
  const { invoice: InvoiceCrInvoice, isFetchInvoicePending: isFetchInvoicePendingCrInvoice } =
    useInvoice(log.logInfo?.id, crInvoice);
  //Duplicated
  const crInvoiceDuplicated = [EVENT_TYPE.SELLING_INVOICE_DUPLICATED].includes(log.event!);
  const {
    invoice: originalCrInvoiceDuplicated,
    isFetchInvoicePending: isFetchInvoicePendingOriginalCrInvoiceDuplicated
  } = useInvoice(log.logInfo?.id, crInvoiceDuplicated && !!log.logInfo?.id);
  const {
    invoice: duplicateCrInvoiceDuplicated,
    isFetchInvoicePending: isFetchInvoicePendingDuplicateCrInvoiceDuplicated
  } = useInvoice(log.logInfo?.duplicateId, crInvoiceDuplicated && !!log.logInfo?.duplicateId);


  //---------------------------------------------------Buying Invoice
  const crBuyingInvoice = [
    EVENT_TYPE.BUYING_INVOICE_CREATED,
    EVENT_TYPE.BUYING_INVOICE_UPDATED,
    EVENT_TYPE.BUYING_INVOICE_DELETED,
    EVENT_TYPE.BUYING_INVOICE_PRINTED,
  ].includes(log.event!);
  const { invoice: InvoiceCrBuyingInvoice, isFetchInvoicePending: isFetchInvoicePendingCrBuyingInvoice } =
    useBuyingInvoice(log.logInfo?.id, crBuyingInvoice);
  //Duplicated
  const crBuyingInvoiceDuplicated = [EVENT_TYPE.BUYING_INVOICE_DUPLICATED].includes(log.event!);
  const {
    invoice: originalCrBuyingInvoiceDuplicated,
    isFetchInvoicePending: isFetchInvoicePendingOriginalCrBuyingInvoiceDuplicated
  } = useBuyingInvoice(log.logInfo?.id, crBuyingInvoiceDuplicated && !!log.logInfo?.id);
  const {
    invoice: duplicateCrBuyingInvoiceDuplicated,
    isFetchInvoicePending: isFetchInvoicePendingDuplicateCrBuyingInvoiceDuplicated
  } = useBuyingInvoice(log.logInfo?.duplicateId, crBuyingInvoiceDuplicated && !!log.logInfo?.duplicateId);

  //---------------------------------------------------Selling Payment
  const crPayment = [
    EVENT_TYPE.SELLING_PAYMENT_CREATED,
    EVENT_TYPE.SELLING_PAYMENT_UPDATED,
    EVENT_TYPE.SELLING_PAYMENT_DELETED,
    EVENT_TYPE.SELLING_PAYEMENT_PRINTED
  ].includes(log.event!);

  const { payment: paymentCrPayment, isFetchPaymentPending: isFetchPaymentPendingCrPayment } =
    usePayment(log.logInfo?.id, crPayment);

  
  //---------------------------------------------------Buying Payment
  const crBuyingPayment = [
    EVENT_TYPE.BUYING_PAYMENT_CREATED,
    EVENT_TYPE.BUYING_PAYMENT_UPDATED,
    EVENT_TYPE.BUYING_PAYMENT_DELETED,
    EVENT_TYPE.BUYING_PAYEMENT_PRINTED
  ].includes(log.event!);

  const { payment: paymentCrBuyingPayment, isFetchPaymentPending: isFetchPaymentPendingCrBuyingPayment } =
    useBuyingPayment(log.logInfo?.id, crBuyingPayment);

  //activty ----------------------------------------------------------------------------------------
  const crActivity = [
    EVENT_TYPE.ACTIVITY_CREATED,
    EVENT_TYPE.ACTIVITY_UPDATED,
    EVENT_TYPE.ACTIVITY_DELETED
  ].includes(log.event!);

  const { activity: activityCrActivity, isFetchActivityPending: isFetchActivityPendingCrActivity } =
    useActivity(log.logInfo?.id, crActivity);

  //Logic ------------------------------------------------------------------------------------------

  //---------------------------------User
  if (crUser) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          user_name: UserCrUser?.username,
          username: user?.username
        }}
        isPending={isFetchUserPendingCrUser}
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
          role_label: RoleCrRole?.label,
          username: user?.username
        }}
        isPending={isFetchRolePendingCrRole}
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
          firm_name: FirmCrFirm?.name,
          username: user?.username
        }}
        isPending={isFetchFirmPendingCrFirm}
      />
    );
  //--------------------------------Interlocutor
  else if (crInterlocutor) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          firm_name: FirmCrInterlocutor?.name,
          interlocutor_name: `${InterlocutorCrInterlocutor?.name} ${InterlocutorCrInterlocutor?.surname}`,
          username: user?.username
        }}
        isPending={isFetchInterlocutorPendingCrInterlocutor}
      />
    );
  } else if (crInterlocutorPromoted) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          firm_name: FirmCrInterlocutor?.name,
          promoted: `${promoted?.name} ${promoted?.surname}`,
          demoted: `${demoted?.name} ${demoted?.surname}`,
          username: user?.username
        }}
        isPending={
          isFetchFirmPendingInterlocutorCrInterlocutorPromoted ||
          isFetchInterlocutorPendingPromotedCrInterlocutorPromoted ||
          isFetchInterlocutorPendingDemotedCrInterlocutorPromoted
        }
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
          quotation_seq: QuotationCrQuotation?.sequential,
          username: user?.username
        }}
        isPending={isFetchQuotationPendingCrQuotation}
      />
    );
  } else if (crQuotationInvoiced) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}${!log.logInfo.invoiceId ? '_marked' : ''}`}
        values={{
          quotation_seq: quotationCrQuotationInvoice?.sequential,
          invoice_seq: invoiceCrQuotationInvoice?.sequential,
          username: user?.username
        }}
        isPending={
          isFetchQuotationPendingCrQuotationInvoiced || isFetchInvoicePendingCrInvoiceInvoiced
        }
      />
    );
  } else if (crQuotationDuplicated) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          quotation_seq: originalCrQuotationDuplicated?.sequential,
          duplicate_seq: duplicateCrQuotationDuplicated?.sequential,
          username: user?.username
        }}
        isPending={
          isFetchQuotationPendingOriginalCrQuotationDuplicated ||
          isFetchQuotationPendingDuplicateCrQuotationDuplicated
        }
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
          quotation_seq: QuotationCrBuyingQuotation?.sequential,
          username: user?.username
        }}
        isPending={isFetchQuotationPendingCrBuyingQuotation}
      />
    );
  } else if (crBuyingQuotationInvoiced) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}${!log.logInfo.invoiceId ? '_marked' : ''}`}
        values={{
          quotation_seq: quotationCrBuyingQuotationInvoice?.sequential,
          invoice_seq: invoiceCrBuyingQuotationInvoice?.sequential,
          username: user?.username
        }}
        isPending={
          isFetchQuotationPendingCrBuyingQuotationInvoiced || isFetchInvoicePendingCrBuyingInvoiceInvoiced
        }
      />
    );
  } else if (crBuyingQuotationDuplicated) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          quotation_seq: originalCrBuyingQuotationDuplicated?.sequential,
          duplicate_seq: duplicateCrBuyingQuotationDuplicated?.sequential,
          username: user?.username
        }}
        isPending={
          isFetchQuotationPendingOriginalCrBuyingQuotationDuplicated ||
          isFetchQuotationPendingDuplicateCrBuyingQuotationDuplicated
        }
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
          invoice_seq: InvoiceCrInvoice?.sequential,
          username: user?.username
        }}
        isPending={isFetchInvoicePendingCrInvoice}
      />
    );
  } else if (crInvoiceDuplicated) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          invoice_seq: originalCrInvoiceDuplicated?.sequential,
          duplicate_seq: duplicateCrInvoiceDuplicated?.sequential,
          username: user?.username
        }}
        isPending={
          isFetchInvoicePendingOriginalCrInvoiceDuplicated ||
          isFetchInvoicePendingDuplicateCrInvoiceDuplicated
        }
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
            invoice_seq: InvoiceCrBuyingInvoice?.sequential,
            username: user?.username
          }}
          isPending={isFetchInvoicePendingCrBuyingInvoice}
        />
      );
    } else if (crBuyingInvoiceDuplicated) {
      return (
        <Trans
          ns="logger"
          i18nKey={`events.${log.event}`}
          values={{
            invoice_seq: originalCrBuyingInvoiceDuplicated?.sequential,
            duplicate_seq: duplicateCrBuyingInvoiceDuplicated?.sequential,
            username: user?.username
          }}
          isPending={
            isFetchInvoicePendingOriginalCrBuyingInvoiceDuplicated ||
            isFetchInvoicePendingDuplicateCrBuyingInvoiceDuplicated
          }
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
          payment_seq: `PAY-${paymentCrPayment?.id}`,
          username: user?.username
        }}
        isPending={isFetchPaymentPendingCrPayment}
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
          payment_seq: `PAY-${paymentCrBuyingPayment?.id}`,
          username: user?.username
        }}
        isPending={isFetchPaymentPendingCrBuyingPayment}
      />
    );
  } 
  else if (crActivity) {
    return (
      <Trans
        ns="logger"
        i18nKey={`events.${log.event}`}
        values={{
          activity_label: activityCrActivity?.label,
          username: user?.username
        }}
        isPending={isFetchActivityPendingCrActivity}
      />
    );
  } else
    return (
      <Trans ns="logger" i18nKey={`events.${log.event}`} values={{ username: user?.username }} />
    );
};
