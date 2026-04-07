import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import type {AppColors} from '@/theme';
import type {AccessLevel} from '@/services/roomAccess';
import type {HomeMember} from '@/services/homes';
import {
  GRANT_ACCESS_LEVELS,
  ACCESS_LABELS,
  ACCESS_COLORS,
} from '../roomDetail.constants';
import {styles} from '../roomDetail.styles';

type Props = {
  visible: boolean;
  members: HomeMember[];
  colors: AppColors;
  isSaving: boolean;
  onGrant: (userId: number, level: AccessLevel) => void;
  onClose: () => void;
};

export const GrantAccessSheet = ({
  visible,
  members,
  colors,
  isSaving,
  onGrant,
  onClose,
}: Props) => {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<AccessLevel>('VIEW');

  const handleGrant = () => {
    if (selectedUserId == null) return;
    onGrant(selectedUserId, selectedLevel);
  };

  const getDisplayName = (m: HomeMember) =>
    m.userName ?? m.userEmail ?? `User #${m.userId}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[styles.sheet, {backgroundColor: colors.card}]}
          onPress={() => {}}>
          <View
            style={[styles.sheetHandle, {backgroundColor: colors.cardBorder}]}
          />
          <Text style={[styles.sheetTitle, {color: colors.text}]}>
            Beri Akses
          </Text>

          {/* Member picker */}
          <Text style={[styles.sheetSectionLabel, {color: colors.textMuted}]}>
            Pilih Anggota
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{paddingHorizontal: 16, marginBottom: 12}}>
            <View style={{flexDirection: 'row', gap: 8}}>
              {members.map(m => {
                const active = selectedUserId === m.userId;
                return (
                  <TouchableOpacity
                    key={m.userId}
                    style={[
                      styles.memberChip,
                      {
                        backgroundColor: active ? colors.primary : colors.chip,
                        borderColor: active
                          ? colors.primary
                          : colors.cardBorder,
                      },
                    ]}
                    onPress={() => setSelectedUserId(m.userId)}>
                    <Text
                      style={[
                        styles.memberChipText,
                        {color: active ? '#fff' : colors.text},
                      ]}
                      numberOfLines={1}>
                      {getDisplayName(m)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Level picker */}
          <Text style={[styles.sheetSectionLabel, {color: colors.textMuted}]}>
            Level Akses
          </Text>
          <View
            style={{
              flexDirection: 'row',
              gap: 10,
              paddingHorizontal: 16,
              marginBottom: 20,
            }}>
            {GRANT_ACCESS_LEVELS.map(level => {
              const active = selectedLevel === level;
              const color = ACCESS_COLORS[level];
              return (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.levelChip,
                    {
                      flex: 1,
                      backgroundColor: active ? `${color}20` : colors.chip,
                      borderColor: active ? color : colors.cardBorder,
                    },
                  ]}
                  onPress={() => setSelectedLevel(level)}>
                  <Text
                    style={[
                      styles.levelChipText,
                      {color: active ? color : colors.textMuted},
                    ]}>
                    {ACCESS_LABELS[level]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Submit */}
          <View style={{paddingHorizontal: 16, paddingBottom: 8}}>
            <TouchableOpacity
              style={[
                styles.grantBtn,
                {
                  backgroundColor:
                    selectedUserId != null ? colors.primary : colors.chip,
                },
              ]}
              onPress={handleGrant}
              disabled={selectedUserId == null || isSaving}
              activeOpacity={0.8}>
              {isSaving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text
                  style={[
                    styles.grantBtnText,
                    {
                      color: selectedUserId != null ? '#fff' : colors.textMuted,
                    },
                  ]}>
                  Beri Akses
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={{height: 16}} />
        </Pressable>
      </Pressable>
    </Modal>
  );
};
