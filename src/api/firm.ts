import axios from './axios';
import { address } from './address';
import { interlocutor } from './interlocutor';
import { SOCIAL_TITLE } from '../types/enums';
import { isValidUrl } from '@/utils/string.utils';
import { CreateFirmDto, Firm, PagedFirm, ToastValidation, UpdateFirmDto } from '@/types';
import { FIRM_FILTER_ATTRIBUTES } from '@/constants/firm.filter-attributes';
import { useTranslation } from 'react-i18next';

const TEST_CABINET =
  typeof window !== 'undefined' ? process.env.NEXT_PUBLIC_CABINET_ID : process.env.CABINET_ID;

const factory = (): CreateFirmDto => {
  return {
    website: '',
    name: '',
    taxIdNumber: '',
    isPerson: false,
    invoicingAddress: {
      address: '',
      address2: '',
      region: '',
      zipcode: '',
      countryId: -1
    },
    deliveryAddress: {
      address: '',
      address2: '',
      region: '',
      zipcode: '',
      countryId: -1
    },
    cabinetId: parseInt(TEST_CABINET || '1'),
    activityId: -1,
    currencyId: -1,
    paymentConditionId: -1,
    mainInterlocutor: {
      title: SOCIAL_TITLE.MR,
      name: '',
      surname: '',
      email: '',
      phone: '',
      position: ''
    },
    notes: ''
  };
};

const findPaginated = async (
  page: number = 1,
  size: number = 5,
  order: 'ASC' | 'DESC' = 'ASC',
  sortKey: string = 'id',
  search: string = '',
  interlocutorId?: number,
  relations: string[] = [
    'interlocutorsToFirm',
    'interlocutorsToFirm.interlocutor',
    'currency',
    'activity'
  ],
): Promise<PagedFirm> => {
  const queryInterlocutor = interlocutorId ? `interlocutorsToFirm.interlocutor.id||$eq||${interlocutorId}` : '';
  const generalFilter = search
    ? Object.values(FIRM_FILTER_ATTRIBUTES)
        .map((key) => `${key}||$cont||${search}`)
        .join('||$or||')
    : '';
    let requestUrl =`public/firm/list?sort=${sortKey},${order}&limit=${size}&page=${page}&join=${relations.join(',')}`


    let combinedFilters = generalFilter;
    if (queryInterlocutor) {
      combinedFilters = combinedFilters ? `${queryInterlocutor}&&(${combinedFilters})` : queryInterlocutor;
    }
    if (combinedFilters) {
      requestUrl += `&filter=${combinedFilters}`;
    }
  const response = await axios.get<PagedFirm>(requestUrl);
  return response.data;
};

const findChoices = async (
  relations: string[] = [
    'interlocutorsToFirm',
    'interlocutorsToFirm.interlocutor',
    'currency',
    'activity',
    'paymentCondition'
  ]
): Promise<Partial<Firm>[]> => {
  const response = await axios.get<Partial<Firm>[]>(`public/firm/all?join=${relations.join(',')}`);
  return response.data;
};

const findOne = async (
  id?: number,
  relations: string[] = [
    'interlocutorsToFirm',
    'interlocutorsToFirm.interlocutor',
    'currency',
    'activity',
    'paymentCondition',
    'invoicingAddress',
    'invoicingAddress.country',
    'deliveryAddress',
    'deliveryAddress.country'
  ]
): Promise<Firm> => {
  const response = await axios.get<Firm>(`public/firm/${id}?join=${relations.join(',')}`);
  return response.data;
};

const create = async (firm: CreateFirmDto): Promise<Firm> => {
  const response = await axios.post<Firm>('public/firm', {
    ...firm,
    cabinetId: parseInt(TEST_CABINET || '1')
  });
  return response.data;
};

const validate = (firm: CreateFirmDto | UpdateFirmDto): ToastValidation => {
  
  const interlocutorValidation = firm?.mainInterlocutor
    ? interlocutor.validate(firm?.mainInterlocutor)
    : undefined;
  if (interlocutorValidation?.message) return interlocutorValidation;

  if (!firm.name) return { message: 'api.firm.firm_name_required' };
  if (!firm.taxIdNumber && !firm.isPerson)
    return { message: 'api.firm.tax_number_required' };

  if (firm?.website != '' && !isValidUrl(firm?.website || ''))
    return { message: 'api.firm.invalid_website'};

  if (!firm.paymentConditionId)
    return { message:'api.firm.payment_condition_required' };

    if (!firm.currencyId)
    return { message: 'api.firm.currency_required' };
  const invoicingAddressValidation = firm?.invoicingAddress
    ? address.validate(firm?.invoicingAddress)
    : undefined;
  if (invoicingAddressValidation?.message)
    return {
      message: 'api.firm.invoicing_address_prefix' ,
      supp_message:invoicingAddressValidation?.message
    };

  const deliveryAddressValidation = firm?.deliveryAddress
    ? address.validate(firm?.deliveryAddress)
    : undefined;
  if (deliveryAddressValidation?.message)
    return {
      message:  'api.firm.delivery_address_prefix',
      supp_message:deliveryAddressValidation?.message
    };

  return { message: '' };
};

const update = async (firm: UpdateFirmDto): Promise<Firm> => {
  const response = await axios.put<Firm>(`public/firm/${firm.id}`, firm);
  return response.data;
};

const remove = async (id: number, password: string) => {
  const { data, status } = await axios.delete<Firm>(`public/firm/${id}`, {
    data: { password }
  });
  return { data, status };
};

export const firm = {
  findPaginated,
  findOne,
  findChoices,
  create,
  factory,
  update,
  remove,
  validate
};
