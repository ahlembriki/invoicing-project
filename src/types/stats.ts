import { BuyingInvoice } from "./invoices/buying-invoice";
import { BuyingPayment } from "./payments/buying-payment";
import { BuyingQuotation } from "./quotations/buying-quotation";

import  {Quotation as SellingQuotation} from "./quotations/selling-quotation"
import  {Invoice as SellingInvoice} from "./invoices/selling-invoice"
import  {Payment as SellingPayment} from "./payments/selling-payment"

export interface GetGlobalStatsDto {
    period?: string;
    topClientNb?: number;
    topSupplierNb?: number;
    cabinetCurrency?: string;
    firmId?:number

  }
  
  export interface GlobalStats {
    totalExpenses: number;
    totalIncome: number;
    netProfit: number;
    netMargin: number;
    roi: number;
    payableAmount: number;
    receivableAmount: number;  
    dso:number;
    dpo:number;
    topClients: TopEntity[];
    topSuppliers: TopEntity[];
    salesMonthlyFlux: MonthlyFlux[];
    purchasesMonthlyFlux: MonthlyFlux[];

  }
  export interface SellingStats {
    financialMetrics: {
      totalIncome: number;
      totalDiscount: number;
      totalTax: number;
      totalWithholding: number;
      averageBasket: number;
      overduePayments: number;
      receivableAmount: number;  

    };
    processMetrics: {
      quotationToInvoice: number;
      quotationAcceptance: number;
      quotationRejection: number;
      clientRetention: number;
      quotationToInvoiceTime: number;
      invoiceToPaymentTime: number;
    };
    statusStatistics: {
      quotations: StatusStatsDto[];
      invoices: StatusStatsDto[];
    };
    recentActivities: {
      quotations:SellingQuotation[] | BuyingQuotation[];
      invoices: SellingInvoice[] | BuyingInvoice[];
      payments: SellingPayment[] | BuyingPayment[];
    };
    countTrends: {
      quotations:{date:string;count:number;}[] ;
      invoices: {date:string;count:number;}[] ;
      payments:{date:string;count:number;}[] ;
    };
  }

  export interface BuyingStats{
    financialMetrics: {
      totalExpenses: number;
      totalDiscount: number;
      totalTax: number;
      totalWithholding: number;
      averageOrderValue: number;
      overduePayments: number;
      payableAmount: number;

    };
    processMetrics: {
      quotationToInvoice:number;
      quotationToInvoiceTime: number;
      invoiceToPaymentTime: number; 
  
    };
    statusStatistics: {
      quotations: StatusStatsDto[];
      invoices: StatusStatsDto[];
    };
    recentActivities: {
      quotations:SellingQuotation[] | BuyingQuotation[];
      invoices: SellingInvoice[] | BuyingInvoice[];
      payments: SellingPayment[] | BuyingPayment[];
    };
    countTrends: {
      quotations:{date:string;count:number;}[];
      invoices: {date:string;count:number;}[];
      payments:{date:string;count:number;}[];
    };
  }
  
  export interface ClientStats {
    financialMetrics: {
      totalIncome: number;
      totalDiscount: number;
      totalTax: number;
      totalWithholding: number;
      averageBasket: number;
      overduePayments: number;
      receivableAmount: number;  

    };
    processMetrics: {
      quotationToInvoice: number;
      quotationAcceptance: number;
      quotationRejection: number;
      quotationToInvoiceTime: number;
      invoiceToPaymentTime: number;
    };
    statusStatistics: {
      quotations: StatusStatsDto[];
      invoices: StatusStatsDto[];
    };
    recentActivities: {
      quotations:SellingQuotation[] | BuyingQuotation[];
      invoices: SellingInvoice[] | BuyingInvoice[];
      payments: SellingPayment[] | BuyingPayment[];
    };
    countTrends: {
      quotations:{date:string;count:number;}[] ;
      invoices: {date:string;count:number;}[] ;
      payments:{date:string;count:number;}[] ;
    };
    salesMonthlyFlux: MonthlyFlux[];
    purchasesMonthlyFlux: MonthlyFlux[];
  }



  export interface SupplierStats{
    financialMetrics: {
      totalExpenses: number;
      totalDiscount: number;
      totalTax: number;
      totalWithholding: number;
      averageOrderValue: number;
      overduePayments: number;
      payableAmount: number;

    };
    processMetrics: {
      quotationToInvoice:number;
      quotationToInvoiceTime: number;
      invoiceToPaymentTime: number; 
  
    };
    statusStatistics: {
      quotations: StatusStatsDto[];
      invoices: StatusStatsDto[];
    };
    recentActivities: {
      quotations:SellingQuotation[] | BuyingQuotation[];
      invoices: SellingInvoice[] | BuyingInvoice[];
      payments: SellingPayment[] | BuyingPayment[];
    };
    countTrends: {
      quotations:{date:string;count:number;}[];
      invoices: {date:string;count:number;}[];
      payments:{date:string;count:number;}[];
    };
    salesMonthlyFlux: MonthlyFlux[];
    purchasesMonthlyFlux: MonthlyFlux[];
  }
  
  export class UserStats {
    relatedQuotations?:number;
    relatedInvoices?:number;
    relatedPayments?:number;
  
    totalActions?:number;
    monthlyActions?:number;
    weeklyActions?:number;
    peakHours?:{hour:string,count:number}[];
  
    totalSystemActions?:number;
  
    firmActions?:number;
    interlocutorActions?:number;
    sellingActions?:number;
    buyingActions?:number;
    systemActions?:number;
    adminstrativeActions?:number;
  
  }
  interface TopEntity {
    id: number;
    name: string;
    amount: number;
  }
  
  interface MonthlyFlux {
    month: string;
    amount: number;
  }

interface StatusStatsDto {
  status: string;
  count: number;
}

type StatusStatistics = {
  [key: string]: StatusStatsDto[];
};