import axios from './axios';
import {
  BankAccount,
  CreateBankAccountDto,
  PagedBankAccount,
  ToastValidation,
  UpdateBankAccountDto
} from '@/types';
import { BANK_ACCOUNT_FILTER_ATTRIBUTES } from '@/constants/bank-account.filter-attributes';
import isIBAN from 'validator/lib/isIBAN';
import { isBIC } from 'validator';


const factory = (): BankAccount => {
  return {
    id: undefined,
    name: '',
    bic: '',
    currency: undefined,
    iban: '',
    rib: '',
    isMain: false
  };
};

const findPaginated = async (
  page: number = 1,
  size: number = 5,
  order: 'ASC' | 'DESC' = 'ASC',
  sortKey: string = '',
  search: string = ''
): Promise<PagedBankAccount> => {
  const generalFilters = search
    ? Object.values(BANK_ACCOUNT_FILTER_ATTRIBUTES)
      .map((key) => `${key}||$cont||${search}`)
      .join('||$or||')
    : '';

  let requestUrl = `public/bank-account/list?join=currency&limit=${size}&page=${page}`;

  if (sortKey) {
    requestUrl += `&sort=${sortKey},${order}`;
  }

  if (generalFilters) {
    requestUrl += `&filter=${generalFilters}`;
  }

  const response = await axios.get<PagedBankAccount>(requestUrl);
  return response.data;
};

const find = async (): Promise<BankAccount[]> => {
  const response = await axios.get('public/bank-account/all');
  return response.data;
};

const create = async (bankAccount: CreateBankAccountDto): Promise<BankAccount> => {
  const response = await axios.post<BankAccount>('public/bank-account', bankAccount);
  return response.data;
};

const update = async (bankAccount: UpdateBankAccountDto): Promise<BankAccount> => {
  const response = await axios.put<BankAccount>(
    `public/bank-account/${bankAccount.id}`,
    bankAccount
  );
  return response.data;
};

const remove = async (id: number) => {
  const { data, status } = await axios.delete<BankAccount>(`public/bank-account/${id}`);
  return { data, status };
};


const validate = (
  bankAccount: Partial<BankAccount>,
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


export const bankAccount = {
  find,
  findPaginated,
  factory,
  create,
  update,
  remove,
  validate
};
