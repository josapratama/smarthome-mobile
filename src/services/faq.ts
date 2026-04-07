import {api} from './api';

export type FAQCategory =
  | 'GENERAL'
  | 'ACCOUNT'
  | 'DEVICES'
  | 'BILLING'
  | 'TECHNICAL'
  | 'PRIVACY'
  | 'OTHER';

export interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: FAQCategory;
  isPublished: boolean;
  helpfulCount: number;
  notHelpfulCount: number;
  displayOrder: number;
  createdAt: string;
}

export interface FAQCategoryCount {
  category: FAQCategory;
  count: number;
}

export const faqApi = {
  list: async (params?: {
    category?: FAQCategory;
    search?: string;
    limit?: number;
  }) => {
    const res = await api.get<{data: {faqs: FAQ[]}}>('/faq', {params});
    return res.data?.faqs ?? [];
  },

  getById: async (id: number) => {
    const res = await api.get<{data: {faq: FAQ}}>(`/faq/${id}`);
    return res.data.faq;
  },

  getCategories: async () => {
    const res = await api.get<{data: {categories: FAQCategoryCount[]}}>(
      '/faq/categories',
    );
    return res.data?.categories ?? [];
  },

  markFeedback: async (id: number, helpful: boolean) => {
    await api.post(`/faq/${id}/feedback`, {helpful});
  },
};
