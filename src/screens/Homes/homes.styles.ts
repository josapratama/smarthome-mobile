import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({
  container: {flex: 1},
  list: {padding: 16},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  empty: {alignItems: 'center', paddingVertical: 64, gap: 12},
  emptyText: {fontSize: 15},
  emptyBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  emptyBtnText: {color: '#fff', fontWeight: '700', fontSize: 14},

  // Pending invites banner
  invitesBanner: {padding: 16, gap: 10, borderBottomWidth: 1},
  invitesBannerTitle: {fontSize: 13, fontWeight: '700', marginBottom: 4},
  inviteCard: {borderRadius: 12, borderWidth: 1, padding: 12, gap: 10},
  inviteInfo: {gap: 2},
  inviteHomeName: {fontSize: 14, fontWeight: '700'},
  inviteFrom: {fontSize: 12},
  inviteActions: {flexDirection: 'row', gap: 8},
  inviteBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  inviteBtnText: {fontSize: 13, fontWeight: '700', color: '#fff'},
});
