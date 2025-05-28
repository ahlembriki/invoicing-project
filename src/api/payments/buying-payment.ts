import { PAYMENT_FILTER_ATTRIBUTES } from '@/constants/payment-filter.attributes';

import axios from '../axios';
import { upload } from '../upload';
import { api } from '..';
import { BuyingPayment, BuyingPaymentUploadedFile, CreateBuyingPaymentDto, PagedBuyingPayment, UpdateBuyingPaymentDto } from '@/types/payments/buying-payment';
import { ToastValidation } from '@/types';

const findOne = async (
  id: number,
  relations: string[] = [
    'currency',
    'invoices',
    'invoices.invoice',
    'invoices.invoice.currency',
    'uploads',
    'uploads.upload'
  ]
): Promise<BuyingPayment & { files: BuyingPaymentUploadedFile[] }> => {
  const response = await axios.get<BuyingPayment>(`public/buying-payment/${id}?join=${relations.join(',')}`);
  return { ...response.data, files: await getPaymentUploads(response.data) };
};

const findPaginated = async (
  page: number = 1,
  size: number = 5,
  order: 'ASC' | 'DESC' = 'ASC',
  sortKey: string,
  search: string = '',
  relations: string[] = [],
  firmId?: number,
  interlocutorId?: number
): Promise<PagedBuyingPayment> => {
  let filters: string = ""
  let mainCondition = "";
  if (firmId || interlocutorId) {
    mainCondition = firmId ? `firmId||$eq||${firmId}` : interlocutorId ? `interlocutorId||$eq||${interlocutorId}` : "";
  }
  const generalFilter = search
    ? Object.values(PAYMENT_FILTER_ATTRIBUTES)
      .map((key) => mainCondition ? `${key}||$cont||${search};${mainCondition}` : `${key}||$cont||${search}`)
      .join('||$or||')
    : '';


  if (generalFilter) {
    filters = generalFilter;
  }
  else if (mainCondition) {
    filters = mainCondition;
  }
  const response = await axios.get<PagedBuyingPayment>(
    new String().concat(
      'public/buying-payment/list?',
      `sort=${sortKey},${order}&`,
      `filter=${filters}&`,
      `limit=${size}&page=${page}&`,
      `join=${relations.join(',')}`
    )
  );
  return response.data;
};

const uploadPaymentFiles = async (files: File[]): Promise<number[]> => {
  return files && files?.length > 0 ? await upload.uploadFiles(files) : [];
};

const create = async (payment: CreateBuyingPaymentDto, files: File[] = []): Promise<BuyingPayment> => {
  const uploadIds = await uploadPaymentFiles(files);
  const response = await axios.post<CreateBuyingPaymentDto>('public/buying-payment', {
    ...payment,
    uploads: uploadIds.map((id) => {
      return { uploadId: id };
    })
  });
  return response.data;
};


const download = async (id: number, cabinetId: number, template: string): Promise<any> => {
  const payment = await findOne(id, []);
  const response = await axios.get<string>(`public/buying-payment/${id}/download?template=${template}&cabinet=${cabinetId}`, {
    responseType: 'blob'
  });
  const blob = new Blob([response.data], { type: response.headers['content-type'] });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.download = `PAY-${payment.id}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return response;
};

const getPaymentUploads = async (payment: BuyingPayment): Promise<BuyingPaymentUploadedFile[]> => {
  if (!payment?.uploads) return [];

  const uploads = await Promise.all(
    payment.uploads.map(async (u) => {
      if (u?.upload?.slug) {
        const blob = await api.upload.fetchBlobBySlug(u.upload.slug);
        const filename = u.upload.filename || '';
        if (blob)
          return { upload: u, file: new File([blob], filename, { type: u.upload.mimetype }) };
      }
      return { upload: u, file: undefined };
    })
  );
  return uploads
    .filter((u) => !!u.file)
    .sort(
      (a, b) =>
        new Date(a.upload.createdAt ?? 0).getTime() - new Date(b.upload.createdAt ?? 0).getTime()
    ) as BuyingPaymentUploadedFile[];
};

const update = async (payment: UpdateBuyingPaymentDto, files: File[] = []): Promise<BuyingPayment> => {
  const uploadIds = await uploadPaymentFiles(files);
  const response = await axios.put<BuyingPayment>(`public/buying-payment/${payment.id}`, {
    ...payment,
    uploads: [
      ...(payment.uploads || []),
      ...uploadIds.map((id) => {
        return { uploadId: id };
      })
    ]
  });
  return response.data;
};

const remove = async (id: number): Promise<BuyingPayment> => {
  const response = await axios.delete<BuyingPayment>(`public/buying-payment/${id}`);
  return response.data;
};

const validate = (payment: Partial<BuyingPayment>, used: number, paid: number): ToastValidation => {
  if (!payment.firmId) return { message: 'api.payment.required_firm' }

  if (!payment.date) return { message: 'api.payment.required_date' };
  if (!payment?.amount || payment?.amount <= 0)
    return { message: 'api.payment.positive_amount' };
  if (payment?.fee === undefined || payment?.fee === null || Number.isNaN(payment.fee) || payment?.fee < 0)
    return { message: 'api.payment.positive_or_zero_fee' };
  if (payment?.fee > payment?.amount) return { message: 'api.payment.fee_less_than_amount' };
  if (!payment?.convertionRateToCabinet|| payment?.convertionRateToCabinet <= 0)
    return { message: 'api.payment.positive_or_zero_conversion_rate' };
  if (paid !== used)
    return { message: 'api.payment.amount_equals_invoices_total' };
  if (payment.invoices?.some((invoice) => invoice.amount && invoice.amount < 0)) {
    return { message: 'api.payment.positive_paid_amount' };
  }
  if (payment.invoices?.some((invoice) => !invoice.convertionRate || invoice.convertionRate <= 0)) {
    return { message: 'api.payment.positive_or_zero_invoice_conversion_rate' };
  }
  return { message: '' };
};

export const buyingPayment = { findOne, findPaginated, create, update, remove, validate, download };
