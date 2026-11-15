import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({
  container: {flex: 1},

  // Stats bar
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  statItem: {flexDirection: 'row', alignItems: 'center', gap: 5},
  statText: {fontSize: 12},
  statDivider: {width: 1, height: 14},
  onlineDot: {width: 7, height: 7, borderRadius: 4},

  // Tab bar
  tabBar: {flexDirection: 'row', borderBottomWidth: 1},
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  tabLabel: {fontSize: 13, fontWeight: '600'},

  // Shared
  list: {padding: 16, gap: 8},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  empty: {
    alignItems: 'center',
    paddingVertical: 64,
    gap: 10,
    paddingHorizontal: 32,
  },
  emptyText: {fontSize: 15, fontWeight: '600', textAlign: 'center'},
  emptyHint: {fontSize: 12, textAlign: 'center', lineHeight: 18},

  // Device card
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  deviceIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceInfo: {flex: 1},
  deviceName: {fontSize: 14, fontWeight: '600'},
  deviceMeta: {fontSize: 12, marginTop: 2},
  statusDot: {width: 9, height: 9, borderRadius: 5},

  // Grant card
  grantCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  grantAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grantAvatarText: {fontSize: 18, fontWeight: '700'},
  grantInfo: {flex: 1, gap: 2},
  grantName: {fontSize: 14, fontWeight: '600'},
  grantEmail: {fontSize: 12},
  accessBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  accessBadgeText: {fontSize: 11, fontWeight: '700'},

  // FAB
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },

  // Bottom sheet
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 8},
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 4,
  },
  sheetSub: {fontSize: 13, paddingHorizontal: 20, marginBottom: 16},
  sheetSectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 20,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Privacy sheet rows
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  privacyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacyLabel: {fontSize: 14, fontWeight: '600'},
  privacyDesc: {fontSize: 12, marginTop: 2},

  // Grant sheet
  memberChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    maxWidth: 140,
  },
  memberChipText: {fontSize: 13, fontWeight: '600'},
  levelChip: {
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  levelChipText: {fontSize: 14, fontWeight: '700'},
  grantBtn: {paddingVertical: 14, borderRadius: 14, alignItems: 'center'},
  grantBtnText: {fontSize: 15, fontWeight: '700'},
});
