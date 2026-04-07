import {t} from '@/i18n';

export type OnboardingItem = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

export const getOnboardingData = (): OnboardingItem[] => [
  {
    id: '1',
    title: t('onboarding.welcome'),
    description: t('onboarding.welcomeDesc'),
    icon: 'home-automation',
  },
  {
    id: '2',
    title: t('onboarding.control'),
    description: t('onboarding.controlDesc'),
    icon: 'cellphone-link',
  },
  {
    id: '3',
    title: t('onboarding.automate'),
    description: t('onboarding.automateDesc'),
    icon: 'robot',
  },
];
