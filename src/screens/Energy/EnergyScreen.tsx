import React, { useRef, useState } from 'react';
import {
  View,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useAppColors } from '@/theme';
import { EnergyTab, ENERGY_TABS, EnergyFilter } from './energy.types';
import { useEnergyData } from './hooks/useEnergyData';
import { EnergyTabBar } from './components/EnergyTabBar';
import { OverviewTab } from './components/OverviewTab';
import { DevicesTab } from './components/DevicesTab';
import { PredictionsTab } from './components/PredictionsTab';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_KEYS = ENERGY_TABS.map(t => t.key);

export const EnergyScreen = () => {
  const colors = useAppColors();
  const [tab, setTab] = useState<EnergyTab>('overview');
  const [filter, setFilter] = useState<EnergyFilter>({
    period: 'month',
    deviceIds: [],
  });
  const scrollRef = useRef<ScrollView>(null);

  const {
    stats,
    devices,
    predictions,
    costPerKwh,
    tariffDescription,
    tariffNotSet,
    chartData,
    isLoading,
    isRefreshing,
    handleRefresh,
  } = useEnergyData(tab, filter);

  const handleTabChange = (newTab: EnergyTab) => {
    const index = TAB_KEYS.indexOf(newTab);
    scrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
    setTab(newTab);
  };

  const handleSwipe = (e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    const newTab = TAB_KEYS[index] as EnergyTab;
    if (newTab && newTab !== tab) setTab(newTab);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <EnergyTabBar
        activeTab={tab}
        colors={colors}
        onTabChange={handleTabChange}
      />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onMomentumScrollEnd={handleSwipe}
          style={styles.pager}
        >
          {/* Tab: Ringkasan */}
          <ScrollView
            style={{ width: SCREEN_WIDTH }}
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
            <OverviewTab
              stats={stats}
              chartData={chartData}
              costPerKwh={costPerKwh}
              tariffDescription={tariffDescription}
              tariffNotSet={tariffNotSet}
              filter={filter}
              onFilterChange={setFilter}
              devices={devices}
              colors={colors}
            />
          </ScrollView>

          {/* Tab: Perangkat */}
          <ScrollView
            style={{ width: SCREEN_WIDTH }}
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
            <DevicesTab devices={devices} colors={colors} />
          </ScrollView>

          {/* Tab: Prediksi AI */}
          <ScrollView
            style={{ width: SCREEN_WIDTH }}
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
            <PredictionsTab predictions={predictions} colors={colors} />
          </ScrollView>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pager: { flex: 1 },
  scroll: { padding: 16, gap: 12 },
});
