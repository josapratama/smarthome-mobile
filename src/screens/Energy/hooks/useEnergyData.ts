import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { energyApi } from '@/services/energy';
import { EnergyTab, EnergyFilter, EnergyChartData } from '../energy.types';

export const useEnergyData = (tab: EnergyTab, filter: EnergyFilter) => {
  const [chartData, setChartData] = useState<EnergyChartData[]>([]);

  // Stats query
  const {
    data: stats,
    isLoading: statsLoading,
    isRefetching: statsRefetching,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['energy-stats'],
    queryFn: energyApi.getStats,
    retry: false,
    refetchInterval: 30000, // Auto-refresh every 30s
  });

  // Devices query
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
    refetchInterval: 30000, // Auto-refresh every 30s
  });

  // Predictions query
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

  // Cost query
  const { data: cost } = useQuery({
    queryKey: ['energy-cost'],
    queryFn: energyApi.getCost,
    retry: false,
  });

  // Usage history query with filter
  const {
    data: usageHistory = [],
    isLoading: usageLoading,
    isRefetching: usageRefetching,
    refetch: refetchUsage,
  } = useQuery({
    queryKey: ['energy-usage', filter],
    queryFn: () => {
      const params: any = {
        period: filter.period,
        deviceIds: filter.deviceIds.length > 0 ? filter.deviceIds : undefined,
      };

      // Calculate date range based on period
      const now = new Date();
      if (filter.period === 'today') {
        const start = new Date(now.setHours(0, 0, 0, 0));
        const end = new Date(now.setHours(23, 59, 59, 999));
        params.from = start.toISOString();
        params.to = end.toISOString();
      } else if (filter.period === 'date' && filter.selectedDate) {
        const start = new Date(filter.selectedDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(filter.selectedDate);
        end.setHours(23, 59, 59, 999);
        params.from = start.toISOString();
        params.to = end.toISOString();
      } else if (filter.period === 'month') {
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(
          now.getFullYear(),
          now.getMonth() + 1,
          0,
          23,
          59,
          59,
        );
        params.from = start.toISOString();
        params.to = end.toISOString();
      } else if (filter.period === 'year') {
        const start = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
        params.from = start.toISOString();
        params.to = end.toISOString();
      }

      return energyApi.getUsageHistory(params);
    },
    retry: false,
    enabled: tab === 'overview',
    refetchInterval: 30000, // Auto-refresh every 30s
  });

  // Process chart data based on filter
  useEffect(() => {
    if (!usageHistory || usageHistory.length === 0) {
      setChartData([]);
      return;
    }

    if (filter.period === 'today' || filter.period === 'date') {
      // Hourly chart — backend returns per-hour buckets (UTC timestamp)
      // Use local hours so chart matches user's timezone
      const hourlyData = new Map<number, number>();
      usageHistory.forEach(item => {
        const hour = new Date(item.timestamp).getHours(); // local time
        hourlyData.set(hour, (hourlyData.get(hour) || 0) + item.energyKwh);
      });

      const data: EnergyChartData[] = Array.from({ length: 24 }, (_, i) => ({
        label: `${i}`,
        value: hourlyData.get(i) || 0,
      }));
      setChartData(data);
    } else if (filter.period === 'month') {
      // Daily chart — each item is 1 day (max-min per day from backend)
      const now = filter.selectedDate || new Date();
      const daysInMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
      ).getDate();
      const dailyData = new Map<number, number>();

      usageHistory.forEach(item => {
        const day = new Date(item.timestamp).getDate();
        dailyData.set(day, (dailyData.get(day) || 0) + item.energyKwh);
      });

      const data: EnergyChartData[] = Array.from(
        { length: daysInMonth },
        (_, i) => ({
          label: `${i + 1}`,
          value: dailyData.get(i + 1) || 0,
        }),
      );
      setChartData(data);
    } else if (filter.period === 'year') {
      // Monthly chart — sum daily values per month
      const monthlyData = new Map<number, number>();
      usageHistory.forEach(item => {
        const month = new Date(item.timestamp).getMonth();
        monthlyData.set(month, (monthlyData.get(month) || 0) + item.energyKwh);
      });

      const monthNames = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'Mei',
        'Jun',
        'Jul',
        'Agu',
        'Sep',
        'Okt',
        'Nov',
        'Des',
      ];
      const data: EnergyChartData[] = monthNames.map((name, i) => ({
        label: name,
        value: monthlyData.get(i) || 0,
      }));
      setChartData(data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usageHistory, filter.period, filter.selectedDate?.getTime()]);

  const isLoading =
    statsLoading ||
    (tab === 'devices' && devicesLoading) ||
    (tab === 'predictions' && predictionsLoading) ||
    (tab === 'overview' && usageLoading);

  const isRefreshing =
    statsRefetching ||
    ((tab === 'devices' || tab === 'overview') && devicesRefetching) ||
    (tab === 'predictions' && predictionsRefetching) ||
    (tab === 'overview' && usageRefetching);

  const handleRefresh = () => {
    refetchStats();
    if (tab === 'devices' || tab === 'overview') {
      refetchDevices();
      refetchUsage();
    }
    if (tab === 'predictions') refetchPredictions();
  };

  return {
    stats,
    devices,
    predictions,
    usageHistory,
    costPerKwh: cost?.costPerKwh && cost.costPerKwh > 0 ? cost.costPerKwh : 0,
    tariffDescription: cost?.tariffDescription ?? null,
    tariffNotSet: cost?.tariffNotSet ?? false,
    chartData,
    isLoading,
    isRefreshing,
    handleRefresh,
  };
};
