import {useQuery} from '@tanstack/react-query';
import {energyApi} from '@/services/energy';
import {EnergyTab} from '../energy.types';

export const useEnergyData = (tab: EnergyTab) => {
  const {
    data: stats,
    isLoading: statsLoading,
    isRefetching: statsRefetching,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['energy-stats'],
    queryFn: energyApi.getStats,
    retry: false,
  });

  const {
    data: devices = [],
    isLoading: devicesLoading,
    isRefetching: devicesRefetching,
    refetch: refetchDevices,
  } = useQuery({
    queryKey: ['energy-devices'],
    queryFn: energyApi.getDevices,
    retry: false,
    enabled: tab === 'devices' || tab === 'overview',
  });

  const {
    data: predictions = [],
    isLoading: predictionsLoading,
    isRefetching: predictionsRefetching,
    refetch: refetchPredictions,
  } = useQuery({
    queryKey: ['energy-predictions'],
    queryFn: energyApi.getPredictions,
    retry: false,
    enabled: tab === 'predictions',
  });

  const {data: cost} = useQuery({
    queryKey: ['energy-cost'],
    queryFn: energyApi.getCost,
    retry: false,
  });

  const isLoading =
    statsLoading ||
    (tab === 'devices' && devicesLoading) ||
    (tab === 'predictions' && predictionsLoading);

  const isRefreshing =
    statsRefetching ||
    ((tab === 'devices' || tab === 'overview') && devicesRefetching) ||
    (tab === 'predictions' && predictionsRefetching);

  const handleRefresh = () => {
    refetchStats();
    if (tab === 'devices' || tab === 'overview') refetchDevices();
    if (tab === 'predictions') refetchPredictions();
  };

  const chartData = [...devices]
    .sort((a, b) => b.monthUsage - a.monthUsage)
    .slice(0, 7)
    .map(d => ({
      label: d.deviceName.split(' ')[0],
      value: parseFloat(d.monthUsage.toFixed(2)),
    }));

  return {
    stats,
    devices,
    predictions,
    costPerKwh: cost?.costPerKwh ?? 1444,
    chartData,
    isLoading,
    isRefreshing,
    handleRefresh,
  };
};
