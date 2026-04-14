import React, { useState } from 'react';
import {
  View,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useAppColors } from '@/theme';
import { EnergyTab, EnergyFilter } from './energy.types';
import { useEnergyData } from './hooks/useEnergyData';
import { EnergyTabBar } from './components/EnergyTabBar';
import { EnergyFilterComponent } from './components/EnergyFilter';
import { OverviewTab } from './components/OverviewTab';
import { DevicesTab } from './components/DevicesTab';
import { PredictionsTab } from './components/PredictionsTab';

export const EnergyScreen = () => {
  const colors = useAppColors();
  const [tab, setTab] = useState<EnergyTab>('overview');
  const [filter, setFilter] = useState<EnergyFilter>({
    period: 'month',
    deviceIds: [],
  });

  const {
    stats,
    devices,
    predictions,
    costPerKwh,
    chartData,
    isLoading,
    isRefreshing,
    handleRefresh,
  } = useEnergyData(tab, filter);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <EnergyTabBar activeTab={tab} colors={colors} onTabChange={setTab} />

      {tab === 'overview' && (
        <EnergyFilterComponent
          filter={filter}
          devices={devices}
          onFilterChange={setFilter}
        />
      )}

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
        >
          {tab === 'overview' && (
            <OverviewTab
              stats={stats}
              chartData={chartData}
              costPerKwh={costPerKwh}
              filter={filter}
              colors={colors}
            />
          )}
          {tab === 'devices' && (
            <DevicesTab
              devices={devices}
              costPerKwh={costPerKwh}
              colors={colors}
            />
          )}
          {tab === 'predictions' && (
            <PredictionsTab predictions={predictions} colors={colors} />
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 16, gap: 12 },
});
