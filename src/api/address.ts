import { Address, ToastValidation } from '@/types';

const factory = (): Address => {
  return {
    address: '',
    address2: '',
    region: '',
    zipcode: '',
    countryId: 227
  };
};

const validate = (address: Partial<Address>): ToastValidation => {
  if (address.address == '') return { message: 'api.address.address_required' };
  if (address?.zipcode && isNaN(parseInt(address.zipcode)))
    return { message: 'api.address.postal_code_numeric' };
  if (address?.zipcode && address.zipcode.length > 5)
    return { message: 'api.address.postal_code_max_length'};
  return { message: '' };
};

export const address = { factory, validate };
