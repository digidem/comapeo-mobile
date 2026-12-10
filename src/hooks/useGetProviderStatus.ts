import {useSuspenseQuery} from '@tanstack/react-query';
import {getProviderStatusAsync} from 'expo-location';

export function useGetProviderStatus() {
  return useSuspenseQuery({
    queryKey: ['LocationProviderStatus'],
    refetchInterval: 10000,
    queryFn: () => {
      return getProviderStatusAsync();
    },
  });
}
