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

  // Shared list
  list: {padding: 16, gap: 8},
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

  // Member card
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  memberAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberInfo: {flex: 1},
  memberNameRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  memberName: {fontSize: 14, fontWeight: '600'},
  roleBadge: {paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8},
  roleText: {fontSize: 11, fontWeight: '700'},
  memberStatus: {fontSize: 12, marginTop: 2},
  memberEmail: {fontSize: 12, marginTop: 1},

  // Transfer ownership button
  transferBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  transferBtnText: {fontSize: 13},

  // FAB
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },

  // Invite sheet
  inviteOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  inviteSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 32,
  },
  inviteHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#475569',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  inviteTitle: {
    fontSize: 17,
    fontWeight: '700',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  inviteForm: {paddingHorizontal: 20, gap: 4},
  inviteLabel: {fontSize: 12, fontWeight: '600', marginBottom: 4},
  inviteInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  roleRow: {flexDirection: 'row', gap: 10},
  roleOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  roleOptionText: {fontSize: 14, fontWeight: '600'},
  inviteActions: {flexDirection: 'row', gap: 10, marginTop: 16},
  inviteBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  inviteBtnPrimary: {borderWidth: 0},
  inviteBtnText: {fontSize: 14, fontWeight: '700'},
});
