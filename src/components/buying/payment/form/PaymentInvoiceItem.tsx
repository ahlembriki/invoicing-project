import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Currency } from '@/types';
import { transformDate } from '@/utils/date.utils';
import { useRouter } from 'next/router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import dinero from 'dinero.js';
import { createDineroAmountFromFloatWithDynamicCurrency } from '@/utils/money.utils';
import { BuyingPaymentInvoiceEntry } from '@/types/payments/buying-payment';
import { UneditableInput } from '@/components/ui/uneditable/uneditable-input';
import { toast } from 'sonner';

interface PaymentInvoiceItemProps {
  className?: string;
  invoiceEntry: BuyingPaymentInvoiceEntry;
  currency?: Currency;
  onChange: (item: BuyingPaymentInvoiceEntry) => void;
  edit?: boolean;

}

export const PaymentInvoiceItem: React.FC<PaymentInvoiceItemProps> = ({
  className,
  invoiceEntry,
  currency,
  onChange,
  edit = true,


}) => {
  const router = useRouter();
  const { t: tInvoicing } = useTranslation('invoicing');

  const invoiceCurrency = invoiceEntry.invoice?.currency;
  const digitAfterComma = invoiceCurrency?.digitAfterComma || 2;

  React.useEffect(() => {
    if (invoiceCurrency?.id === currency?.id && !invoiceEntry.convertionRate) {
      onChange({ ...invoiceEntry, convertionRate: 1 });
    }
  }, [invoiceCurrency?.id, currency?.id]);

  const total = React.useMemo(() => {
    return dinero({
      amount: createDineroAmountFromFloatWithDynamicCurrency(
        invoiceEntry?.invoice?.total || 0,
        digitAfterComma
      ),
      precision: digitAfterComma
    });
  }, [invoiceEntry, digitAfterComma]);

  const amountPaid = React.useMemo(() => {
    return dinero({
      amount: createDineroAmountFromFloatWithDynamicCurrency(
        invoiceEntry?.invoice?.amountPaid || 0,
        digitAfterComma
      ),
      precision: digitAfterComma
    });
  }, [invoiceEntry, digitAfterComma]);

  const taxWithholdingAmount = React.useMemo(() => {
    return dinero({
      amount: createDineroAmountFromFloatWithDynamicCurrency(
        invoiceEntry?.invoice?.taxWithholdingAmount || 0,
        digitAfterComma
      ),
      precision: digitAfterComma
    });
  }, [invoiceEntry, digitAfterComma]);

  const remainingAmount = React.useMemo(() => {
    return total.subtract(amountPaid.add(taxWithholdingAmount));
  }, [total, amountPaid, taxWithholdingAmount]);

  const currentRemainingAmount = React.useMemo(() => {
    const amount = dinero({
      amount: createDineroAmountFromFloatWithDynamicCurrency(
        invoiceEntry.amount || 0,
        digitAfterComma
      ),
      precision: digitAfterComma
    });

    const convertedAmount = amount.multiply(
      invoiceCurrency?.id === currency?.id ? 1 : invoiceEntry.convertionRate || 1
    );

    return remainingAmount.subtract(convertedAmount);
  }, [remainingAmount, invoiceEntry.amount, invoiceEntry.convertionRate, digitAfterComma, invoiceCurrency]);

  const handleAmountPaidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      const inputValue = parseFloat(e.target.value);
      const rawValue = createDineroAmountFromFloatWithDynamicCurrency(
        inputValue,
        currency?.digitAfterComma || 3
      );

      const newAmount = dinero({
        amount: rawValue,
        precision: currency?.digitAfterComma || 3
      });

      // Appliquer le taux de conversion SI les devises sont différentes
      const convertedAmount = newAmount.multiply(
        invoiceCurrency?.id === currency?.id ? 1 : invoiceEntry.convertionRate || 1
      );

      const updatedRemaining = remainingAmount.subtract(convertedAmount);

      if (updatedRemaining.isNegative()) {
        toast.error('The amount exceeds the remaining balance.');
        onChange({ ...invoiceEntry, amount: 0 });

        return; // Blocage du traitement
      }

      onChange({ ...invoiceEntry, amount: newAmount.toUnit() });
    } else {
      onChange({ ...invoiceEntry, amount: undefined });
    }
  };
  const handleConversionRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {

      const newRate = parseFloat(e.target.value);

      const digit = currency?.digitAfterComma || 3;

      const rawAmount = createDineroAmountFromFloatWithDynamicCurrency(
        invoiceEntry.amount || 0,
        digit
      );

      const baseAmount = dinero({
        amount: rawAmount,
        precision: digit
      });

      const convertedAmount = baseAmount.multiply(
        invoiceCurrency?.id === currency?.id ? 1 : newRate
      );

      const updatedRemaining = remainingAmount.subtract(convertedAmount);

      if (updatedRemaining.isNegative()) {
        toast.error('The conversion rate makes the amount exceed the remaining balance.');
        onChange({ ...invoiceEntry, convertionRate: 1 });
        return;
      }

      onChange({ ...invoiceEntry, convertionRate: newRate });
    }
    else {
      onChange({ ...invoiceEntry, convertionRate: undefined });
    }
  };

  return (
    <div className={cn('flex flex-row items-center justify-between', className)}>
      {/* Invoice Sequential */}
      <div className="w-2/12 flex flex-col gap-2">
        <Label className="font-thin">{tInvoicing('invoice.singular')} N°</Label>
        <Label
          className="underline cursor-pointer"
          onClick={() => {
            router.push(`/buying/invoice/${invoiceEntry.invoice?.id}/view`);
          }}>
          {invoiceEntry.invoice?.sequential || 'N/A'}
        </Label>
      </div>
      {/* Invoice Due Date */}
      <div className="w-2/12 flex flex-col gap-2">
        <Label className="font-thin">{tInvoicing('invoice.attributes.due_date')}</Label>
        <Label>
          {invoiceEntry.invoice?.dueDate ? (
            transformDate(invoiceEntry.invoice.dueDate)
          ) : (
            <span>{tInvoicing('payment.no_date')}</span>
          )}
        </Label>
      </div>
      {/* Total */}
      <div className="w-1/12 flex flex-col gap-2">
        <Label className="font-thin">{tInvoicing('invoice.attributes.total')}</Label>
        <Label>
          {total.toUnit()} {invoiceCurrency?.symbol || '$'}
        </Label>
      </div>
      {/* Amount Paid */}
      <div className="w-2/12 flex flex-col gap-2">
        <Label className="font-thin">{tInvoicing('invoice.attributes.payment')}</Label>
        {edit ? (<Input
          type="number"
          onChange={handleAmountPaidChange}
          value={invoiceEntry.amount} />
        ) : (
          <UneditableInput value={invoiceEntry.amount} />
        )}      </div>
      {/* Convertion Rate */}
      <div className="w-2/12 flex flex-col gap-2">
        <Label className="font-thin">{tInvoicing('payment.attributes.convertion_rate')}</Label>
        {edit ? (<Input
          disabled={invoiceCurrency?.id === currency?.id}
          type="number"
          placeholder="1"
          value={invoiceCurrency?.id === currency?.id ? 1 :invoiceEntry.convertionRate}
          onChange={handleConversionRateChange}
        />
        ) : (
          <UneditableInput value={invoiceEntry.convertionRate} />
        )}
      </div>
      {/* Remaining Amount */}
      <div className="w-2/12 flex flex-col gap-2">
        <Label className="font-thin">{tInvoicing('invoice.attributes.remaining_amount')}</Label>
        <Label>
          {currentRemainingAmount.toUnit().toFixed(digitAfterComma)} {invoiceCurrency?.symbol}
        </Label>
      </div>
    </div>
  );
};
