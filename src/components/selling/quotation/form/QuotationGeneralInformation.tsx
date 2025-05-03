import { Firm, Interlocutor } from '@/types';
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
import React from 'react';
import { AddressDetails } from '../../../invoicing-commons/AddressDetails';
import { cn } from '@/lib/utils';
import { useQuotationManager } from '@/components/selling/quotation/hooks/useQuotationManager';
import { SequenceInput } from '@/components/invoicing-commons/SequenceInput';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { UneditableCalendarDayPicker } from '@/components/ui/uneditable/uneditable-calendar-day-picker';
import { UneditableInput } from '@/components/ui/uneditable/uneditable-input';
import { DatePicker } from '@/components/ui/date-picker';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface QuotationGeneralInformationProps {
  className?: string;
  firms: Firm[];
  isInvoicingAddressHidden?: boolean;
  isDeliveryAddressHidden?: boolean;
  loading?: boolean;
  edit?: boolean;
}

export const QuotationGeneralInformation = ({
  className,
  firms,
  isInvoicingAddressHidden,
  isDeliveryAddressHidden,
  edit = true,
  loading
}: QuotationGeneralInformationProps) => {
  const { t: tCommon } = useTranslation('common');
  const { t: tInvoicing } = useTranslation('invoicing');
  const router = useRouter();
  const quotationManager = useQuotationManager();
  const mainInterlocutor = quotationManager.firm?.interlocutorsToFirm?.find(
    (entry) => entry?.isMain
  );

  return (
    <div className="border-b">
    <Card className={cn('w-full border-0 shadow-none', className)}>
      <CardHeader>
        <CardTitle>
          {tInvoicing('common.general_information')}
        </CardTitle>
      </CardHeader>
      <CardContent>

      <div className="flex gap-4 mt-1">
        
        {/* Date */}
        <div className="w-full">
          <Label>{tInvoicing('quotation.attributes.date')} (*)</Label>

          {edit ? (
            <DatePicker
              className="w-full m-1"
              value={quotationManager?.date || new Date()}
              onChange={(value: Date) => {
                quotationManager.set('date', value);
              }}
              isPending={loading}
            />
          ) : (
            <UneditableCalendarDayPicker value={quotationManager?.date} />
          )}
        </div>
        {/* Due Date */}
        <div className="w-full">
          <Label>{tInvoicing('quotation.attributes.due_date')} (*)</Label>
          {edit ? (
            <DatePicker
              className="w-full m-1"
              value={quotationManager?.dueDate || new Date()}
              onChange={(value: Date) => {
                quotationManager.set('dueDate', value);
              }}
              isPending={loading}
            />
          ) : (
            <UneditableCalendarDayPicker value={quotationManager?.dueDate} />
          )}
        </div>
      </div>
      {/* Object */}
      <div className="flex gap-4 mt-1">
        <div className="w-4/6">
          <Label>{tInvoicing('quotation.attributes.object')} (*)</Label>
          {edit ? (
            <Input
              className="m-1"
              placeholder="Ex. Devis pour le 1er trimestre 2024"
              value={quotationManager.object || ''}
              onChange={(e) => {
                quotationManager.set('object', e.target.value);
              }}
              isPending={loading}
            />
          ) : (
            <UneditableInput value={quotationManager.object} />
          )}
        </div>
        {/* Sequential */}
        <div className="w-2/6">
          <Label>{tInvoicing('quotation.singular')} N°</Label>
          <SequenceInput
          className='m-1'
            prefix={quotationManager.sequentialNumber?.prefix}
            dateFormat={quotationManager.sequentialNumber?.dynamicSequence}
            value={quotationManager.sequentialNumber?.next}
            loading={loading}
          />
        </div>
      </div>
      <div>
      <div className="flex gap-4 mt-1 border-b">
      {/* Firm */}

          <div className="flex flex-col gap-4 w-1/2">
            <div>
              <Label>{tInvoicing('quotation.attributes.firm')} (*)</Label>
              {edit ? (
                <SelectShimmer isPending={loading}>
                  <Select
                    onValueChange={(e) => {
                      const firm = firms?.find((firm) => firm.id === parseInt(e));
                      quotationManager.setFirm(firm);
                      quotationManager.set('currency', firm?.currency);
                    }}
                    value={quotationManager.firm?.id?.toString()}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={tInvoicing('quotation.associate_firm')} />
                    </SelectTrigger>
                    <SelectContent>
                      {firms?.map((firm: Partial<Firm>) => (
                        <SelectItem
                          key={firm.id}
                          value={firm.id?.toString() || ''}
                          className="mx-1">
                          {firm.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </SelectShimmer>
              ) : (
                <UneditableInput value={quotationManager?.firm?.name} />
              )}
            </div>

            {/* Shortcut to access firm form */}
            {edit && (
              <Label
                className="m-3 underline cursor-pointer"
                onClick={() => router.push('/contacts/new-firm')}>
                {tInvoicing('common.firm_not_there')}
              </Label>
            )}
          </div>
          {/**Interlocutor */}
          <div className="w-1/2">
            <Label>{tInvoicing('quotation.attributes.interlocutor')} (*)</Label>
            {edit ? (
              <SelectShimmer isPending={loading}>
                <Select
                  disabled={!quotationManager?.firm?.id}
                  onValueChange={(e) => {
                    quotationManager.setInterlocutor({ id: parseInt(e) } as Interlocutor);
                  }}
                  value={quotationManager.interlocutor?.id?.toString()}>
                  <SelectTrigger className="m-1">
                    <SelectValue placeholder={tInvoicing('quotation.associate_interlocutor')} />
                  </SelectTrigger>
                  <SelectContent>
                    {quotationManager.firm?.interlocutorsToFirm?.map((entry: any) => (
                      <SelectItem
                        key={entry.interlocutor?.id || 'interlocutor'}
                        value={entry.interlocutor?.id?.toString()}
                        className="mx-1">
                        {entry.interlocutor?.name} {entry.interlocutor?.surname}{' '}
                        {entry.isMain && (
                          <span className="font-bold">({tCommon('words.main_m')})</span>
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SelectShimmer>
            ) : (
              <UneditableInput
                value={
                  <div>
                    {quotationManager?.interlocutor?.name} {quotationManager.interlocutor?.surname}{' '}
                    {quotationManager?.interlocutor?.id == mainInterlocutor?.interlocutor?.id && (
                      <span className="font-bold m-1"> ({tCommon('words.main_m')})</span>
                    )}
                  </div>
                }
              />
            )}
          </div>
        </div>
        {/** Adresees */}
        {!(
          (isInvoicingAddressHidden && isDeliveryAddressHidden) ||
          quotationManager.firm?.id == undefined
        ) && (
          <div className="flex gap-4 m-2">
            {!isInvoicingAddressHidden && (
              <div className="w-1/2">
                <AddressDetails
                  addressType={tInvoicing('quotation.attributes.invoicing_address')}
                  address={quotationManager.firm?.invoicingAddress}
                  loading={loading}
                />
              </div>
            )}
            {!isDeliveryAddressHidden && (
              <div className="w-1/2">
                <AddressDetails
                  addressType={tInvoicing('quotation.attributes.delivery_address')}
                  address={quotationManager.firm?.deliveryAddress}
                  loading={loading}
                />
              </div>
            )}
          </div>
        )}
      </div>
      </CardContent>
            </Card>
    </div>
  );
};
