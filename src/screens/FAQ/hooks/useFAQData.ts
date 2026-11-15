import {useState, useCallback} from 'react';
import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {faqApi, FAQCategory} from '@/services/faq';
import {storage} from '@/services/storage';

const VOTED_KEY = 'faq_voted'; // stored as JSON: {[faqId]: 'helpful' | 'not_helpful'}

const getVoted = (): Record<number, 'helpful' | 'not_helpful'> => {
  try {
    const raw = storage.getString(VOTED_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveVoted = (voted: Record<number, 'helpful' | 'not_helpful'>) => {
  storage.set(VOTED_KEY, JSON.stringify(voted));
};

export const useFAQData = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<FAQCategory | 'ALL'>(
    'ALL',
  );
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [voted, setVoted] =
    useState<Record<number, 'helpful' | 'not_helpful'>>(getVoted);

  const {data: rawFaqs = [], isLoading} = useQuery({
    queryKey: ['faqs', activeCategory, search],
    queryFn: () =>
      faqApi.list({
        category: activeCategory === 'ALL' ? undefined : activeCategory,
        search: search || undefined,
        limit: 50,
      }),
    retry: false,
  });

  // Deduplicate by id — backend may return duplicates
  const faqs = rawFaqs.filter(
    (faq, idx, arr) => arr.findIndex(f => f.id === faq.id) === idx,
  );

  const {data: rawCategories = []} = useQuery({
    queryKey: ['faq-categories'],
    queryFn: faqApi.getCategories,
    retry: false,
  });

  // Deduplicate by category key (backend may return duplicates)
  const categories = rawCategories.filter(
    (cat, idx, arr) => arr.findIndex(c => c.category === cat.category) === idx,
  );

  const feedbackMutation = useMutation({
    mutationFn: ({id, helpful}: {id: number; helpful: boolean}) =>
      faqApi.markFeedback(id, helpful),
    onSuccess: (_, {id, helpful}) => {
      // Persist vote locally so user can't vote again
      const next = {
        ...voted,
        [id]: helpful ? 'helpful' : 'not_helpful',
      } as Record<number, 'helpful' | 'not_helpful'>;
      setVoted(next);
      saveVoted(next);
      queryClient.invalidateQueries({queryKey: ['faqs']});
    },
  });

  const markFeedback = useCallback(
    ({id, helpful}: {id: number; helpful: boolean}) => {
      // Block if already voted
      if (voted[id]) return;
      feedbackMutation.mutate({id, helpful});
    },
    [voted, feedbackMutation],
  );

  const toggleExpand = (id: number) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  return {
    search,
    setSearch,
    activeCategory,
    setActiveCategory,
    expandedId,
    toggleExpand,
    faqs,
    categories,
    isLoading,
    voted,
    markFeedback,
  };
};
