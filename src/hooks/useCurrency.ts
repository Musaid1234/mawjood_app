import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../lib/axios';
import { API_ENDPOINTS } from '../config/api.config';

interface SiteSettings {
  currency?: string;
  [key: string]: any;
}

/**
 * Hook to get currency from site settings
 * Returns the currency code (default: 'SAR') and loading state
 */
export const useCurrency = () => {
  const { data: settings, isLoading } = useQuery<SiteSettings>({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const response = await axiosInstance.get(API_ENDPOINTS.SETTINGS.SITE);
      return response.data.data || {};
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const currency = settings?.currency || 'SAR';

  return {
    currency,
    isLoading,
  };
};

