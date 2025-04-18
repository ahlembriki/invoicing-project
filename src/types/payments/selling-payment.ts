import { Currency } from '../currency';
import { Firm } from '../firm';
import { Invoice } from '../invoices/selling-invoice';
import { PagedResponse } from '../response';
import { DatabaseEntity } from '../response/DatabaseEntity';
import { Upload } from '../upload';

export enum PAYMENT_MODE {
  Cash = 'cash',
  CreditCard = 'credit_card',
  Check = 'check',
  BankTransfer = 'bank_transfer',
  WireTransfer = 'wire_transfer'
}

export interface PaymentUpload extends DatabaseEntity {
  id?: number;
  paymentId?: number;
  payment?: Payment;
  uploadId?: number;
  upload?: Upload;
}
export interface PaymentInvoiceEntry extends DatabaseEntity {
  id?: number;
  invoiceId?: number;
  invoice?: Invoice;
  paymentId?: number;
  payment?: Payment;
  amount?: number;
  convertionRate?: number;

}

export interface Payment extends DatabaseEntity {
  id?: number;
  amount?: number;
  fee?: number;
  date?: string;
  mode?: PAYMENT_MODE;
  notes?: string;
  uploads?: PaymentUpload[];
  invoices?: PaymentInvoiceEntry[];
  currency?: Currency;
  currencyId?: number;
  convertionRateToCabinet?: number;
  firm?: Firm;
  firmId?: number;
}

export interface CreatePaymentDto
  extends Omit<Payment, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'isDeletionRestricted'> {
  files?: File[];
}

export interface UpdatePaymentDto extends CreatePaymentDto {
  id?: number;
}

export interface PagedPayment extends PagedResponse<Payment> { }

export interface PaymentUploadedFile {
  upload: PaymentUpload;
  file: File;
}
