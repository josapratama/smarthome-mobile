import React, {useLayoutEffect} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {useAuthStore} from '@/store/authStore';
import {useHomes} from './hooks/useHomes';
import {HomeCard} from './components/HomeCard';
import {HomeFormModal} from './components/HomeFormModal';
import {PendingInvitesBanner} from './components/PendingInvitesBanner';
import {styles} from './homes.styles';

export const HomesScreen = () => {
  const colors = useAppColors();
  const navigation = useNavigation<any>();
  const user = useAuthStore(state => state.user);

  const {
    homes,
    isLoading,
    refetch,
    pendingInvites,
    modal,
    openCreate,
    openEdit,
    closeModal,
    handleSubmit,
    handleDelete,
    isSaving,
    acceptInvite,
    declineInvite,
    isAccepting,
    isDeclining,
  } = useHomes(user!.id);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={{paddingHorizontal: 12, paddingVertical: 8, marginRight: 4}}
          onPress={openCreate}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="plus" size={24} color={colors.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, colors, openCreate]);

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      {pendingInvites.length > 0 && (
        <PendingInvitesBanner
          invites={pendingInvites}
          colors={colors}
          onAccept={acceptInvite}
          onDecline={declineInvite}
          isAccepting={isAccepting}
          isDeclining={isDeclining}
        />
      )}

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={homes}
          keyExtractor={item => String(item.id)}
          renderItem={({item}) => (
            <HomeCard
              home={item}
              colors={colors}
              onPress={() =>
                navigation.navigate('HomeDetail', {
                  homeId: item.id,
                  homeName: item.name,
                })
              }
              onEdit={() => openEdit(item)}
              onDelete={() => handleDelete(item)}
            />
          )}
          contentContainerStyle={styles.list}
          onRefresh={refetch}
          refreshing={isLoading}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="home-outline" size={64} color={colors.textMuted} />
              <Text style={[styles.emptyText, {color: colors.textSecondary}]}>
                Belum ada home
              </Text>
              <TouchableOpacity
                style={[styles.emptyBtn, {backgroundColor: colors.primary}]}
                onPress={openCreate}>
                <Text style={styles.emptyBtnText}>Buat Home Pertama</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      <HomeFormModal
        visible={!!modal}
        title={modal?.type === 'create' ? 'Buat Home Baru' : 'Edit Home'}
        initial={
          modal?.home
            ? {
                name: modal.home.name,
                addressText: modal.home.addressText ?? '',
                city: modal.home.city ?? '',
                postalCode: modal.home.postalCode ?? '',
                latitude: modal.home.latitude?.toString() ?? '',
                longitude: modal.home.longitude?.toString() ?? '',
              }
            : undefined
        }
        isLoading={isSaving}
        colors={colors}
        onSubmit={handleSubmit}
        onClose={closeModal}
      />
    </View>
  );
};


