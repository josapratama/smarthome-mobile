import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
} from 'react-native';
import {AppColors} from '@/theme';
import {styles} from '../homeDetail.styles';

const ROLE_LABELS: Record<string, string> = {MEMBER: 'Anggota', GUEST: 'Tamu'};

type Props = {
  visible: boolean;
  email: string;
  role: 'MEMBER' | 'GUEST';
  isLoading: boolean;
  colors: AppColors;
  onEmailChange: (v: string) => void;
  onRoleChange: (r: 'MEMBER' | 'GUEST') => void;
  onSubmit: () => void;
  onClose: () => void;
};

export const InviteMemberSheet = ({
  visible,
  email,
  role,
  isLoading,
  colors,
  onEmailChange,
  onRoleChange,
  onSubmit,
  onClose,
}: Props) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}>
    <View style={styles.inviteOverlay}>
      <View style={[styles.inviteSheet, {backgroundColor: colors.card}]}>
        <View style={styles.inviteHandle} />
        <Text style={[styles.inviteTitle, {color: colors.text}]}>
          Undang Anggota
        </Text>

        <View style={styles.inviteForm}>
          <Text style={[styles.inviteLabel, {color: colors.textMuted}]}>
            Email
          </Text>
          <TextInput
            style={[
              styles.inviteInput,
              {
                color: colors.text,
                borderColor: colors.cardBorder,
                backgroundColor: colors.inputBg,
              },
            ]}
            value={email}
            onChangeText={onEmailChange}
            placeholder="email@contoh.com"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text
            style={[
              styles.inviteLabel,
              {color: colors.textMuted, marginTop: 12},
            ]}>
            Role
          </Text>
          <View style={styles.roleRow}>
            {(['MEMBER', 'GUEST'] as const).map(r => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.roleOption,
                  {
                    borderColor:
                      role === r ? colors.primary : colors.cardBorder,
                    backgroundColor:
                      role === r ? `${colors.primary}15` : colors.background,
                  },
                ]}
                onPress={() => onRoleChange(r)}>
                <Text
                  style={[
                    styles.roleOptionText,
                    {color: role === r ? colors.primary : colors.text},
                  ]}>
                  {ROLE_LABELS[r]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inviteActions}>
            <TouchableOpacity
              style={[styles.inviteBtn, {borderColor: colors.cardBorder}]}
              onPress={onClose}>
              <Text style={[styles.inviteBtnText, {color: colors.text}]}>
                Batal
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.inviteBtn,
                styles.inviteBtnPrimary,
                {backgroundColor: colors.primary},
              ]}
              onPress={onSubmit}
              disabled={isLoading || !email.trim()}>
              <Text style={[styles.inviteBtnText, {color: '#fff'}]}>
                {isLoading ? 'Mengirim...' : 'Kirim Undangan'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  </Modal>
);
