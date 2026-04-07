import React, {useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useThemeStore} from '@/store/themeStore';
import {t} from '@/i18n';
import type {RootStackParamList} from '@/types';
import {OnboardingSlide} from './components/OnboardingSlide';
import {getOnboardingData} from './onboarding.data';

const {width} = Dimensions.get('window');
const SLIDES = getOnboardingData();

export const OnboardingScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {isDark} = useThemeStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const isLast = currentIndex === SLIDES.length - 1;

  const handleNext = () => {
    if (!isLast) {
      flatListRef.current?.scrollToIndex({index: currentIndex + 1});
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.navigate('Login');
    }
  };

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: isDark ? '#111827' : '#ffffff'},
      ]}>
      <TouchableOpacity
        style={styles.skipButton}
        onPress={() => navigation.navigate('Login')}>
        <Text
          style={[styles.skipText, {color: isDark ? '#9ca3af' : '#6b7280'}]}>
          {t('common.skip')}
        </Text>
      </TouchableOpacity>

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={({item}) => <OnboardingSlide item={item} isDark={isDark} />}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={e => {
          setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width));
        }}
      />

      <View style={styles.footer}>
        {/* Pagination dots */}
        <View style={styles.pagination}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i === currentIndex
                      ? '#3b82f6'
                      : isDark
                        ? '#374151'
                        : '#e5e7eb',
                },
                i === currentIndex && styles.dotActive,
              ]}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>
            {isLast ? t('common.getStarted') : t('common.next')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  skipText: {fontSize: 16, fontWeight: '600'},
  footer: {paddingHorizontal: 40, paddingBottom: 50},
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  dot: {width: 8, height: 8, borderRadius: 4, marginHorizontal: 4},
  dotActive: {width: 24, borderRadius: 4}, // active dot lebih lebar
  button: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {color: '#ffffff', fontSize: 16, fontWeight: '600'},
});
