import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {RoomCard} from './RoomCard';
import {FormModal} from './FormModal';
import {styles} from '../homeDetail.styles';
import {useRooms} from '../hooks/useRooms';

type Props = {
  homeId: number;
  colors: AppColors;
};

export const RoomsTab = ({homeId, colors}: Props) => {
  const navigation = useNavigation<any>();
  const {
    rooms,
    isLoading,
    refetch,
    modal,
    formName,
    setFormName,
    openCreate,
    openEdit,
    closeModal,
    handleSubmit,
    handleDelete,
    isSaving,
  } = useRooms(homeId);

  return (
    <>
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={rooms}
          keyExtractor={item => String(item.id)}
          renderItem={({item, index}) => (
            <RoomCard
              room={item}
              index={index}
              colors={colors}
              onEdit={() => openEdit(item)}
              onDelete={() => handleDelete(item)}
              onPress={() =>
                navigation.navigate('RoomDetail', {
                  roomId: item.id,
                  roomName: item.name,
                  homeId,
                })
              }
            />
          )}
          contentContainerStyle={styles.list}
          onRefresh={refetch}
          refreshing={isLoading}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="door-open" size={64} color={colors.textMuted} />
              <Text style={[styles.emptyText, {color: colors.textSecondary}]}>
                Belum ada ruangan
              </Text>
              <TouchableOpacity
                style={[styles.emptyBtn, {backgroundColor: colors.primary}]}
                onPress={openCreate}>
                <Text style={styles.emptyBtnText}>Tambah Ruangan</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={openCreate}
        activeOpacity={0.8}>
        <Icon name="plus" size={28} color="#fff" />
      </TouchableOpacity>

      <FormModal
        visible={!!modal}
        title={modal?.type === 'create' ? 'Tambah Ruangan' : 'Edit Ruangan'}
        value={formName}
        placeholder="Nama ruangan (contoh: Ruang Tamu)"
        isLoading={isSaving}
        colors={colors}
        onChange={setFormName}
        onSubmit={handleSubmit}
        onClose={closeModal}
      />
    </>
  );
};
