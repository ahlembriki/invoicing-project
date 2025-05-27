import axios from '../axios';
import { differenceInDays, isAfter } from 'date-fns';
import { DISCOUNT_TYPE } from '../../types/enums/discount-types';
import { upload } from '../upload';
import { api } from '..';

import { INVOICE_FILTER_ATTRIBUTES } from '@/constants/invoice.filter-attributes';
import { BUYING_INVOICE_STATUS, BuyingInvoice, BuyingInvoiceUploadedFile, CreateBuyingInvoiceDto, DuplicateBuyingInvoiceDto, PagedBuyingInvoice, ResponseBuyingInvoiceRangeDto, UpdateBuyingInvoiceDto } from '@/types/invoices/buying-invoice';
import { ToastValidation } from '@/types';

import { AxiosError } from 'axios';
import { WITHHOLDING_FILTER_ATTRIBUTES } from '@/constants/withholding.filter-attributes';

const factory = (): CreateBuyingInvoiceDto => {
  return {
  date: '',
  dueDate: '',
  status: BUYING_INVOICE_STATUS.Unpaid,
  generalConditions: '',
  total: 0,
  subTotal: 0,
  discount: 0,
  discount_type: DISCOUNT_TYPE.AMOUNT,
  currencyId: 0,
  firmId: 0,
  interlocutorId: 0,
  notes: '',
  articleInvoiceEntries: [],
  invoiceMetaData: {
    hasBankingDetails: true,
    hasGeneralConditions: true,
    showArticleDescription: true,
    taxSummary: []
  },
  files: [],
  referenceDocId: 0,
  referenceDocFile: undefined,
  totalRetained: undefined
};
};

const findPaginated = async (
  page: number = 1,
  size: number = 5,
  order: 'ASC' | 'DESC' = 'ASC',
  sortKey: string,
  search: string = '',
  relations: string[] = ['firm', 'interlocutor'],
  firmId?: number,
  interlocutorId?: number
): Promise<PagedBuyingInvoice> => {
  let filters: string = ""
  let mainCondition = "";
  if (firmId || interlocutorId) {
    mainCondition = firmId ? `firmId||$eq||${firmId}` : interlocutorId ? `interlocutorId||$eq||${interlocutorId}` : "";
  }
  const generalFilter = search
    ? Object.values(INVOICE_FILTER_ATTRIBUTES)
      .map((key) => mainCondition ? `${key}||$cont||${search};${mainCondition}` : `${key}||$cont||${search}`)
      .join('||$or||')
    : '';


  if (generalFilter) {
    filters = generalFilter;
  }
  else if (mainCondition) {
    filters = mainCondition;
  }
  const response = await axios.get<PagedBuyingInvoice>(
    new String().concat(
      'public/buying-invoice/list?',
      `sort=${sortKey},${order}&`,
      `filter=${filters}&`,
      `limit=${size}&page=${page}&`,
      `join=${relations.join(',')}`
    )
  );
  return response.data;
};

const findWithholdingPaginated = async (
  page: number = 1,
  size: number = 5,
  order: 'ASC' | 'DESC' = 'ASC',
  sortKey: string,
  search: string = '',
  relations: string[]

): Promise<PagedBuyingInvoice> => {


  const generalFilter = search
  ? Object.values(WITHHOLDING_FILTER_ATTRIBUTES)
      .map((key) => `${key}||$cont||${search}`)
      .join('||$or||')
    : '';

    let filters: string = ""
    let mainCondition = `taxWithholdingId||!$isnull`;
    filters = generalFilter ? `${mainCondition}&&(${generalFilter})` : mainCondition ;
  

  const response = await axios.get<PagedBuyingInvoice>(
    new String().concat(
      'public/buying-invoice/list?',
      `sort=${sortKey},${order}&`,
      `limit=${size}&page=${page}&`,
      `join=${relations.join(',')}&`,
      `filter=${filters}`

    )
  );
  return response.data;
};

const findOne = async (
  id: number,
  relations: string[] = [
    'firm',
    'currency',
    'bankAccount',
    'quotation',
    'interlocutor',
    'firm.currency',
    'invoiceMetaData',
    'uploads',
    'uploads.upload',
    'payments',
    'payments.payment',
    'taxWithholding',
    'articleInvoiceEntries',
    'firm.interlocutorsToFirm',
    'articleInvoiceEntries.article',
    'articleInvoiceEntries.articleInvoiceEntryTaxes',
    'articleInvoiceEntries.articleInvoiceEntryTaxes.tax',
    'referenceDoc'
  ]
): Promise<BuyingInvoice & { files: BuyingInvoiceUploadedFile[] }> => {
  const response = await axios.get<BuyingInvoice>(`public/buying-invoice/${id}?join=${relations.join(',')}`);
  return { ...response.data, files: await getInvoiceUploads(response.data) };
};


const uploadInvoiceFiles = async (files: File[]): Promise<number[]> => {
  return files && files?.length > 0 ? await upload.uploadFiles(files) : [];
};

const create = async (invoice: CreateBuyingInvoiceDto, files: File[]): Promise<BuyingInvoice> => {

  let referenceDocId = invoice.referenceDocId;
  if (invoice.referenceDocFile) {
    const [uploadId] = await uploadInvoiceFiles([invoice.referenceDocFile]);
    referenceDocId = uploadId;
  }

  const uploadIds = await uploadInvoiceFiles(files);
  const response = await axios.post<BuyingInvoice>('public/buying-invoice', {
    ...invoice,
    referenceDocId,
    uploads: uploadIds.map((id) => {
      return { uploadId: id };
    })
  });
  return response.data;
};

const getInvoiceUploads = async (invoice: BuyingInvoice): Promise<BuyingInvoiceUploadedFile[]> => {
  if (!invoice?.uploads) return [];

  const uploads = await Promise.all(
    invoice.uploads.map(async (u) => {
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
    ) as BuyingInvoiceUploadedFile[];
};

const download = async (id: number): Promise<any> => {
  const invoice = await findOne(id, []);
  const response = await axios.get<string>(`public/buying-invoice/${id}/download`, {
    responseType: 'blob'
  });
  const blob = new Blob([response.data], { type: response.headers['content-type'] });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.download = `${invoice.sequential}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return response;
};

const duplicate = async (duplicateInvoiceDto: DuplicateBuyingInvoiceDto): Promise<BuyingInvoice> => {
  const response = await axios.post<BuyingInvoice>('/public/buying-invoice/duplicate', duplicateInvoiceDto);
  return response.data;
};

const deleteTaxWithholding = async (invoiceId: number): Promise<BuyingInvoice> => {
  const existInvoice = await findOne(invoiceId);

  const { files, ...baseInvoice } = existInvoice;

  const updatedInvoice: UpdateBuyingInvoiceDto = {
    ...baseInvoice,
    taxWithholdingId: null,
    taxWithholding:undefined,
    invoiceMetaData: {
      ...baseInvoice.invoiceMetaData,
      hasTaxWithholding: false
    },
    referenceDocFile: baseInvoice.referenceDocFile || undefined
  };

  const response = await axios.put<BuyingInvoice>(`public/buying-invoice/${invoiceId}`, {
    ...updatedInvoice,
    uploads: updatedInvoice.uploads
  });
  return response.data;
};


const update = async (invoice: UpdateBuyingInvoiceDto, files: File[]): Promise<BuyingInvoice> => {
  let existInvoice;

  if (invoice.id) {
    existInvoice = await findOne(invoice.id)
  }
  let referenceDocId
  let referenceDocFile = invoice.referenceDocFile;
  if (referenceDocFile != existInvoice?.referenceDocFile) {
    if (referenceDocFile) {
      [referenceDocId] = await uploadInvoiceFiles([referenceDocFile]);

    }
    else {
      referenceDocId = existInvoice?.referenceDocId
    }
  }

  const uploadIds = await uploadInvoiceFiles(files);
  const response = await axios.put<BuyingInvoice>(`public/buying-invoice/${invoice.id}`, {
    ...invoice,
    referenceDocId,
    uploads: [
      ...(invoice.uploads || []),
      ...uploadIds.map((id) => {
        return { uploadId: id };
      })
    ]
  });
  return response.data;
};

const remove = async (id: number): Promise<BuyingInvoice> => {
  const response = await axios.delete<BuyingInvoice>(`public/buying-invoice/${id}`);
  return response.data;
};

const existSequential = async (sequential: string, firmId: number) => {
  try {
    return await axios.get(`public/buying-invoice/seq?sequential=${sequential}&firmId=${firmId}`);

  } catch (error) {
    if (error instanceof AxiosError) {
      if (error.response?.status === 404) {
        return false; 
      }
    }
    throw new Error('Failed to check sequential');
  }
};

const validate = async (invoice: Partial<BuyingInvoice>): Promise<ToastValidation> => {
  if (!invoice.date) return { message: 'api.invoice.required_date' };
  const invoiceDate = new Date(invoice.date);
  if ((!invoice.referenceDocId && !invoice.referenceDocFile) || (!invoice.referenceDocFile)) {
    return { message: 'api.invoice.required_reference' };
  }
  if (!invoice.sequential) return { message: "api.invoice.required_sequential" };
  if (!/^[A-Z0-9\-]+$/.test(invoice.sequential)) {
    return { message: "api.invoice.invalid_sequential_format" };
  }
  if (invoice.sequential.length < 5) {
    return { message: "api.invoice.min_sequential_length" };
  }

  if (invoice.sequential.length > 20) {
    return { message: "api.invoice.max_sequential_length" };
  }

  if (!invoice.firmId) return {  message: "api.invoice.required_firm" };

  const existInvoice = await existSequential(invoice.sequential, invoice.firmId)


  if (existInvoice && existInvoice.data?.id !== invoice?.id) {
    return { message: "api.invoice.duplicate_sequential" };
  }
  if (!invoice.id && existInvoice) {
    return { message: "api.invoice.duplicate_sequential" };
  }
  if (!invoice.dueDate) return { message: "api.invoice.required_due_date" };
  if (!invoice.object) return { message: "api.invoice.required_object"};
  const dueDate = new Date(invoice.dueDate);
  if (differenceInDays(invoiceDate, dueDate) > 0) {
    return { message: "api.invoice.due_date_invalid" };
  }
  if (!invoice.firmId || !invoice.interlocutorId) {
    return { message: "api.invoice.required_firm_and_interlocutor" };
  }

  if (invoice.articleInvoiceEntries?.length === 1) {
    if (!invoice.articleInvoiceEntries[0]?.article?.title)
        return { message: "api.invoice.required_article" };

  }
  if (invoice.articleInvoiceEntries?.some((entry) => !entry.article?.title))
      return { message: "api.invoice.required_article_title" };


  if (invoice.articleInvoiceEntries?.some((entry) => !entry.quantity))
      return { message: "api.invoice.required_quantity" };

  if (invoice.articleInvoiceEntries?.some((entry) => entry.quantity && entry.quantity <= 0))
      return { message: "api.invoice.positive_quantity" };




  if (invoice.articleInvoiceEntries?.some((entry) => !entry.unit_price))
      return { message: "api.invoice.required_unit_price" };

  if (invoice.articleInvoiceEntries?.some((entry) => entry.unit_price && entry.unit_price <= 0))
      return { message: "api.invoice.positive_unit_price" };



  if (invoice.articleInvoiceEntries?.some((entry) => entry.discount && entry.discount < 0))
      return { message: "api.invoice.discount_min" };


  if (invoice.articleInvoiceEntries?.some((entry) => entry.discount && entry.discount_type === "PERCENTAGE" && entry.discount > 100))
      return { message: "api.invoice.discount_max_percentage" };


  if (invoice.discount && invoice.discount < 0)
      return { message: "api.invoice.discount_min" };



  if (invoice.discount && invoice.discount_type === "PERCENTAGE" && invoice.discount >= 100)
      return { message: "api.invoice.discount_max_percentage" };


  return { message: '' };
};


export const buyingInvoice = {
  factory,
  findPaginated,
  findWithholdingPaginated,
  findOne,
  create,
  download,
  duplicate,
  update,
  remove,
  validate,
  deleteTaxWithholding // <-- Added this line
};
