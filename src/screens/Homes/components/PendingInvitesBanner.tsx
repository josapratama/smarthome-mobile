import React from 'react';
import {View, Text, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {AppColors} from '@/theme';
import {PendingInvite} from '@/services/homes';
import {styles} from '../homes.styles';

type Props = {
  invites: PendingInvite[];
  colors: AppColors;
  onAccept: (homeId: number) => void;
  onDecline: (homeId: number) => void;
  isAccepting: boolean;
  isDeclining: boolean;
};

export const PendingInvitesBanner = ({
  invites,
  colors,
  onAccept,
  onDecline,
  isAccepting,
  isDeclining,
}: Props) => (
  <View style={[styles.invitesBanner, {borderBottomColor: colors.cardBorder}]}>
    <Text style={[styles.invitesBannerTitle, {color: colors.text}]}>
      <Icon name="email-outline" size={14} color={colors.primary} />{' '}
      {invites.length} undangan menunggu
    </Text>
    {invites.map(invite => (
      <View
        key={invite.homeId}
        style={[
          styles.inviteCard,
          {backgroundColor: colors.card, borderColor: colors.cardBorder},
        ]}>
        <View style={styles.inviteInfo}>
          <Text style={[styles.inviteHomeName, {color: colors.text}]}>
            {invite.homeName}
          </Text>
          <Text style={[styles.inviteFrom, {color: colors.textMuted}]}>
            Dari {invite.inviterName} ·{' '}
            {invite.roleInHome === 'MEMBER' ? 'Anggota' : 'Tamu'}
          </Text>
        </View>
        <View style={styles.inviteActions}>
          <TouchableOpacity
            style={[styles.inviteBtn, {backgroundColor: colors.primary}]}
            onPress={() => onAccept(invite.homeId)}
            disabled={isAccepting}>
            <Text style={styles.inviteBtnText}>Terima</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.inviteBtn,
              {
                backgroundColor: 'transparent',
                borderWidth: 1,
                borderColor: colors.cardBorder,
              },
            ]}
            onPress={() => onDecline(invite.homeId)}
            disabled={isDeclining}>
            <Text style={[styles.inviteBtnText, {color: colors.text}]}>
              Tolak
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    ))}
  </View>
);
