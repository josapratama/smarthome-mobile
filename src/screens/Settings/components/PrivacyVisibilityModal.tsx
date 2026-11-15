import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Pressable,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type {AppColors} from '@/theme';
import {styles} from '../settings.styles';

type Visibility = 'PUBLIC' | 'FRIENDS' | 'PRIVATE';

const OPTIONS: {
  value: Visibility;
  label: string;
  icon: string;
  desc: string;
}[] = [
  {
    value: 'PUBLIC',
    label: 'Publik',
    icon: 'earth',
    desc: 'Semua orang bisa melihat profil Anda',
  },
  {
    value: 'FRIENDS',
    label: 'Teman',
    icon: 'account-group',
    desc: 'Hanya teman yang bisa melihat profil Anda',
  },
  {
    value: 'PRIVATE',
    label: 'Privat',
    icon: 'lock',
    desc: 'Hanya Anda yang bisa melihat profil Anda',
  },
];

type Props = {
  visible: boolean;
  current: Visibility;
  colors: AppColors;
  onSelect: (v: Visibility) => void;
  onClose: () => void;
};

export const PrivacyVisibilityModal = ({
  visible,
  current,
  colors,
  onSelect,
  onClose,
}: Props) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}>
    <Pressable style={styles.modalOverlay} onPress={onClose}>
      <Pressable
        style={[styles.modalSheet, {backgroundColor: colors.card}]}
        onPress={() => {}}>
        <View style={styles.modalHandle} />
        <View style={[styles.modalHeader, {borderBottomColor: colors.border}]}>
          <Text style={[styles.modalTitle, {color: colors.text}]}>
            Visibilitas Profil
          </Text>
          <TouchableOpacity
            onPress={onClose}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
            <Icon name="close" size={22} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
        <FlatList
          data={OPTIONS}
          keyExtractor={item => item.value}
          contentContainerStyle={{paddingVertical: 8}}
          renderItem={({item}) => {
            const active = current === item.value;
            return (
              <TouchableOpacity
                style={[
                  styles.modalOption,
                  active && {backgroundColor: `${colors.primary}12`},
                ]}
                onPress={() => {
                  onSelect(item.value);
                  onClose();
                }}
                activeOpacity={0.7}>
                <View
                  style={[
                    styles.rowIcon,
                    {
                      backgroundColor: active
                        ? `${colors.primary}20`
                        : `${colors.textMuted}15`,
                    },
                  ]}>
                  <Icon
                    name={item.icon}
                    size={20}
                    color={active ? colors.primary : colors.textMuted}
                  />
                </View>
                <View style={{flex: 1}}>
                  <Text
                    style={[
                      styles.modalOptionText,
                      {color: active ? colors.primary : colors.text},
                    ]}>
                    {item.label}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: colors.textMuted,
                      marginTop: 1,
                    }}>
                    {item.desc}
                  </Text>
                </View>
                {active && (
                  <Icon name="check-circle" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            );
          }}
        />
      </Pressable>
    </Pressable>
  </Modal>
);
