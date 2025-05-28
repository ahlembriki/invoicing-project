import axios from './axios';
import {
  ToastValidation,
  
} from '@/types';
import { FIRM_BANK_ACCOUNT_FILTER_ATTRIBUTES } from '@/constants/firm-bank-account.filter-attributes';
import { 
  FirmBankAccount ,
  UpdateFirmBankAccountDto , 
  CreateFirmBankAccountDto,
  PagedFirmBankAccount,} from '@/types/firm-bank-account';
import { isBIC, isIBAN } from 'validator';

const factory = (): FirmBankAccount => {
  return {
    id: undefined,
    name: '',
    bic: '',
    currency: undefined,
    iban: '',
    rib: '',
    isMain: false,
    firm: undefined,
    firmId: undefined};
};

const findPaginated = async (
  firmId: number,
  page: number = 1,
  size: number = 5,
  order: 'ASC' | 'DESC' = 'ASC',
  sortKey: string = '',
  search: string = '',
): Promise<PagedFirmBankAccount> => {
  const generalFilters = search
    ? Object.values(FIRM_BANK_ACCOUNT_FILTER_ATTRIBUTES)
        .map((key) => `${key}||$cont||${search}`)
        .join('||$or||')
    : '';

  let requestUrl = `public/firm-bank-account/list?join=firm,currency&limit=${size}&page=${page}`;

  if (sortKey) {
    requestUrl += `&sort=${sortKey},${order}`;
  }
  requestUrl += `&filter=firmId||$eq||${firmId}`;
  if (generalFilters) {
    requestUrl += `&&(${generalFilters})`;
  }

  const response = await axios.get<PagedFirmBankAccount>(requestUrl);
  return response.data;
};

const find = async (firmId?:number): Promise<FirmBankAccount[]> => {
  let requestUrl = `public/firm-bank-account/all`;
  if (firmId) {
    requestUrl += `?filter=firmId||$eq||${firmId}`;
  }
  const response = await axios.get(requestUrl);
  return response.data;
};

const create = async (bankAccount: CreateFirmBankAccountDto): Promise<FirmBankAccount> => {
  const response = await axios.post<FirmBankAccount>('public/firm-bank-account', bankAccount);
  return response.data;
};

const update = async (bankAccount: UpdateFirmBankAccountDto): Promise<FirmBankAccount> => {
  const response = await axios.put<FirmBankAccount>(
    `public/firm-bank-account/${bankAccount.id}`,
    bankAccount
  );
  return response.data;
};

const remove = async (id: number) => {
  const { data, status } = await axios.delete<FirmBankAccount>(`public/firm-bank-account/${id}`);
  return { data, status };
};

const validate = (
  bankAccount: Partial<FirmBankAccount>,
  mainByDefault: boolean = false
): ToastValidation => {
  if (!bankAccount?.name)
    return { message: 'api.bank_account.bank_name_required' };

  if (bankAccount.name.length < 3)
    return { message: 'api.bank_account.bank_name_min_length' };

  if (bankAccount.name.length > 255)
    return { message: 'api.bank_account.bank_name_max_length' };

  if (!bankAccount.bic) {
    return { message: 'api.bank_account.bic_required' };
  }
  if (!isBIC(bankAccount.bic))
    return { message: 'api.bank_account.bic_invalid' };

  if (!bankAccount.rib) {
    return { message: 'api.bank_account.rib_required' };
  }
  if (bankAccount.rib.length > 20)
    return { message: 'api.bank_account.rib_max_length' };

  if (!bankAccount.iban)
    return { message: 'api.bank_account.iban_required' };

  if (!isIBAN(bankAccount.iban))
    return { message: 'api.bank_account.iban_invalid' };

  if (!bankAccount.currency?.id)
    return { message: 'api.bank_account.currency_required' };

  if (mainByDefault && !bankAccount.isMain)
    return { message: 'api.bank_account.main_bank_required' };

  return { message: '' };
};

export const firmBankAccount = {
  find,
  findPaginated,
  factory,
  create,
  update,
  remove,
  validate
};
