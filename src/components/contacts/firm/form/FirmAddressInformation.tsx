import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectShimmer,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { useTranslation } from 'react-i18next';
import { Copy } from 'lucide-react';
import { Address, Country } from '@/types';
import { UneditableInput } from '@/components/ui/uneditable/uneditable-input';

interface FirmAddressInformationProps {
  className?: string;
  address?: Address;
  setAddressField?: (fieldName: string, value: any) => void;
  addressLabel?: string;
  otherAddressLabel?: string;
  icon?: React.ReactNode;
  countries?: Country[];
  handleCopyAddress: () => void;
  disabled?: boolean;
  loading?: boolean;
  edit?: boolean;
}

const FirmAddressInformation = React.memo<FirmAddressInformationProps>(
  ({
    className,
    address,
    setAddressField,
    addressLabel,
    otherAddressLabel,
    icon,
    countries,
    handleCopyAddress,
    disabled,
    loading,
    edit = true
  }) => {
    const { t: tCommon } = useTranslation('common');
    const { t: tCountry } = useTranslation('country');
    const { t: tContacts } = useTranslation('contacts');
    const { t: tInvoice } = useTranslation('invoicing');
    return (
      <Card className={className}>
        <CardHeader className="p-5">
          <CardTitle className="border-b pb-2">
            <div className="flex items-center">
              {icon}
              <Label className="text-sm font-semibold">{tContacts(addressLabel || '')}</Label>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mt-3 w-full">
            {edit && (<Label
              className="flex items-center gap-2 underline my-2 justify-end cursor-pointer"
              onClick={handleCopyAddress}>
              <Copy />
              {tCommon('commands.copy')} {tContacts(otherAddressLabel || '')}
            </Label>)}

            <div>
              <Label>{tContacts('common.address.address')} (*)</Label>
              {edit ? (<Input
                isPending={loading}
                className="mt-1"
                placeholder="Ex. 188 Avenue 14 Janvier"
                disabled={disabled}
                value={address?.address}
                onChange={(e) => setAddressField?.('address', e.target.value)}
              />):(
                <UneditableInput value={address?.address} />
              )}
            </div>
          </div>
          <div className="mt-3 w-full">
            <div>
              <Label>{tContacts('common.address.address2')}</Label>
              {edit ? (<Input
                isPending={loading}
                className="mt-1"
                placeholder="Ex. 188 Avenue 14 Janvier"
                disabled={disabled}
                value={address?.address2}
                onChange={(e) => setAddressField?.('address2', e.target.value)}
              />):(
                <UneditableInput value={address?.address2 || tInvoice("no_data_found")} />
              )}
            </div>
            <div className="flex w-full mt-3">
              <div className="w-2/3">
                <Label>{tContacts('common.address.region')} (*)</Label>
                {edit ? (<Input
                  isPending={loading}
                  className="mt-1"
                  placeholder="Ex. Bizerte"
                  disabled={disabled}
                  value={address?.region}
                  onChange={(e) => setAddressField?.('region', e.target.value)}
                />):(
                  <UneditableInput value={address?.region} />
                )}
              </div>
              <div className="w-1/3 ml-2">
                <Label>{tContacts('common.address.zip_code')} (*)</Label>
                {edit ? (<Input
                  type="number"
                  isPending={loading}
                  className="mt-1"
                  placeholder="Ex. 7000"
                  disabled={disabled}
                  value={address?.zipcode}
                  onChange={(e) => setAddressField?.('zipcode', e.target.value)}
                />):(
                  <UneditableInput value={address?.zipcode} />
                )}
              </div>
            </div>
          </div>

          <div className="mt-2 mr-2 w-full">
            <Label>{tContacts('common.address.country')}</Label>
            <div className="mt-2">
              {edit ? (<SelectShimmer isPending={loading}>
                <Select
                  key={address?.countryId || 'country'}
                  disabled={disabled}
                  value={address?.countryId?.toString()}
                  onValueChange={(e) => setAddressField?.('countryId', parseInt(e))}>
                  <SelectTrigger>
                    <SelectValue placeholder={tContacts('common.address.country')} />
                  </SelectTrigger>
                  <SelectContent>
                    {countries?.map((country) => (
                      <SelectItem key={country.id} value={country?.id?.toString() || ''}>
                        {country?.alpha2code && tCountry(country?.alpha2code)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SelectShimmer>):(
                <UneditableInput value={address?.country?.alpha2code} />
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
);

FirmAddressInformation.displayName = 'FirmAddressInformation';
export default FirmAddressInformation;
