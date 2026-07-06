import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const tabs = [
  { key: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: 'view-dashboard-outline' },
  { key: 'assigned', label: 'Assigned', shortLabel: 'Queue', icon: 'account-multiple-outline' },
  { key: 'consultation', label: 'Consult', shortLabel: 'Consult', icon: 'stethoscope' },
  { key: 'referrals', label: 'Referrals', shortLabel: 'Referrals', icon: 'file-send-outline' },
  { key: 'profile', label: 'Profile', shortLabel: 'Profile', icon: 'account-circle-outline' },
];

const tabIconByKey = {
  dashboard: 'view-dashboard-outline',
  assigned: 'account-multiple-outline',
  consultation: 'stethoscope',
  referrals: 'file-send-outline',
  profile: 'account-circle-outline',
  sp_referrals: 'inbox-arrow-down-outline',
  sp_consultation: 'clipboard-pulse-outline',
  sp_schedule: 'calendar-month-outline',
};

export default function BottomTabBar({ activeTab, onTabPress, tabs: customTabs }) {
  const activeTabs = customTabs || tabs;
  return (
    <View style={styles.bar}>
      {activeTabs.map((tab) => {
        const active = tab.key === activeTab || (activeTab === 'records' && tab.key === 'consultation');

        return (
          <TouchableOpacity
            key={tab.key}
            activeOpacity={0.82}
            onPress={() => onTabPress(tab.key)}
            accessibilityLabel={tab.label}
            style={[styles.tab, active && styles.activeTab]}
          >
            <View style={[styles.iconBadge, active && styles.activeIconBadge]}>
              <MaterialCommunityIcons
                name={tab.icon || tabIconByKey[tab.key] || 'circle-outline'}
                size={16}
                style={[styles.iconGlyph, active && styles.activeIconGlyph]}
              />
            </View>
            <Text style={[styles.label, active && styles.activeLabel]} numberOfLines={1}>
              {tab.shortLabel}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e6edf5',
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 10,
    boxShadow: '0 -10px 24px rgba(15, 23, 42, 0.08)',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 12,
    minHeight: 56,
  },
  activeTab: {
    backgroundColor: '#eff6ff',
  },
  iconBadge: {
    minWidth: 30,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dbeafe',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    marginBottom: 5,
  },
  activeIconBadge: {
    borderColor: '#2563eb',
    backgroundColor: '#2563eb',
  },
  iconGlyph: {
    color: '#64748b',
  },
  activeIconGlyph: {
    color: '#ffffff',
  },
  label: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '800',
  },
  activeLabel: {
    color: '#1d4ed8',
  },
});
