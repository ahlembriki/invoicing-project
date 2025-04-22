import { BuyingStats, ClientStats, GlobalStats, SellingStats, SupplierStats } from '@/types/stats';
import axios from './axios';

const globalFactory = (): GlobalStats => ({
  totalExpenses: 0,
  totalIncome: 0,
  netProfit: 0,
  netMargin: 0,
  roi: 0,
  payableAmount: 0,
  receivableAmount: 0,
  dso: 0,
  dpo: 0,
  topClients: [],
  topSuppliers: [],
  salesMonthlyFlux: [],
  purchasesMonthlyFlux: [],
});

const sellingFactory =():SellingStats =>({
   financialMetrics: {
        totalIncome: 0,
        totalDiscount: 0,
        totalTax:0,
        totalWithholding:0,
        averageBasket: 0,
        overduePayments:0,
        receivableAmount:0
      },
      processMetrics: {
        quotationToInvoice: 0,
        quotationAcceptance: 0,
        quotationRejection: 0,
        clientRetention: 0,
        quotationToInvoiceTime: 0,
        invoiceToPaymentTime: 0,
      },
      statusStatistics: {
        quotations:[],
        invoices: [],
      },
      recentActivities: {
        quotations:[],
        invoices:[],
        payments:[],
      },
      countTrends: {
        quotations: [],
        invoices: [],
        payments: [],
      }
})

const buyingFactory=(): BuyingStats =>({
  financialMetrics: {
    totalExpenses: 0,
    totalDiscount: 0,
    totalTax: 0,
    totalWithholding: 0,
    averageOrderValue: 0,
    overduePayments: 0,
    payableAmount:0
  },
  processMetrics: {
    quotationToInvoice:0,
    quotationToInvoiceTime: 0,
    invoiceToPaymentTime: 0,

  },
  statusStatistics: {
    quotations: [],
    invoices: [],
  },
  recentActivities: {
    quotations:[],
    invoices:[],
    payments:[],
  },
  countTrends: {
    quotations: [],
    invoices: [],
    payments: [],
  }
})

const clientFactory =():ClientStats =>({
  financialMetrics: {
       totalIncome: 0,
       totalDiscount: 0,
       totalTax:0,
       totalWithholding:0,
       averageBasket: 0,
       overduePayments:0,
       receivableAmount:0
     },
     processMetrics: {
       quotationToInvoice: 0,
       quotationAcceptance: 0,
       quotationRejection: 0,
       quotationToInvoiceTime: 0,
       invoiceToPaymentTime: 0,
     },
     statusStatistics: {
       quotations:[],
       invoices: [],
     },
     recentActivities: {
       quotations:[],
       invoices:[],
       payments:[],
     },
     countTrends: {
       quotations: [],
       invoices: [],
       payments: [],
     },
     salesMonthlyFlux: [],
     purchasesMonthlyFlux: [],
})

const supplierFactory=(): SupplierStats =>({
  financialMetrics: {
    totalExpenses: 0,
    totalDiscount: 0,
    totalTax: 0,
    totalWithholding: 0,
    averageOrderValue: 0,
    overduePayments: 0,
    payableAmount:0
  },
  processMetrics: {
    quotationToInvoice:0,
    quotationToInvoiceTime: 0,
    invoiceToPaymentTime: 0,

  },
  statusStatistics: {
    quotations: [],
    invoices: [],
  },
  recentActivities: {
    quotations:[],
    invoices:[],
    payments:[],
  },
  countTrends: {
    quotations: [],
    invoices: [],
    payments: [],
  },
  salesMonthlyFlux: [],
  purchasesMonthlyFlux: [],
})



const getGlobalStats = async (
  topClientNb: number = 5,
  topSupplierNb: number = 5,
  period: string = '30days',
  cabinetCurrency: string  // default currency
): Promise<GlobalStats> => {
  try {
    const response = await axios.get<GlobalStats>('stats/global', { 
      params: { 
        topClientNb, 
        topSupplierNb, 
        period ,
        cabinetCurrency
      } 
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching global stats:', error);
    return globalFactory();
  }
};

const getSellingStats = async (
  period: string = '30days',
  cabinetCurrency: string  // default currency
): Promise<SellingStats> => {
  try {
    const response = await axios.get<SellingStats>('stats/selling', { 
      params: { 
        period ,
        cabinetCurrency
      } 
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching selling stats:', error);
    return sellingFactory();
  }
};


const getBuyingStats = async (
  period: string = '30days',
  cabinetCurrency: string  // default currency
): Promise<BuyingStats> => {
  try {
    const response = await axios.get<BuyingStats>('stats/buying', { 
      params: { 
        period ,
        cabinetCurrency
      } 
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching buying stats:', error);
    return buyingFactory();
  }
};

const getClientStats = async (
  period: string = '30days',
  cabinetCurrency: string , // default currency
  firmId:number
): Promise<ClientStats> => {
  try {
    const response = await axios.get<ClientStats>('stats/client', { 
      params: { 
        period ,
        cabinetCurrency,
        firmId
      } 
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching client stats:', error);
    return clientFactory();
  }
};
const getSupplierStats = async (
  period: string = '30days',
  cabinetCurrency: string , // default currency
  firmId:number
): Promise<SupplierStats> => {
  try {
    const response = await axios.get<SupplierStats>('stats/supplier', { 
      params: { 
        period ,
        cabinetCurrency,
        firmId
      } 
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching supplier stats:', error);
    return supplierFactory();
  }
};
export const stats = {

  globalFactory,
  sellingFactory,
  buyingFactory,
  clientFactory,
  supplierFactory,


  getGlobalStats,
  getSellingStats,
  getBuyingStats,
  getClientStats,
  getSupplierStats
};