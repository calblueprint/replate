import type { PartnerTuple } from '~/api/config';
import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { myAccountStyles as styles } from '@/styles/tabs/my-account-styles';
import { useAuth } from '@/utils/AuthContext';
import { useProfile } from '@/utils/ProfileContext';
import { formatPhoneNumber } from '@/utils/validation';
import { getPartners } from '~/api/config';

export default function MyAccountPage() {
  const { driver, logout } = useAuth();
  const { profile } = useProfile();
  const [partners, setPartners] = useState<PartnerTuple[]>([]);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const list = await getPartners();
        setPartners(list);
      } catch {
        // Partner list is optional here; falls back to '—'
      }
    })();
  }, []);

  const partnerName =
    partners.find(([id]) => id === profile?.partner_id)?.[1] ?? '—';

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      router.replace('/landing');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getInitial = () => {
    if (driver?.first_name) {
      return driver.first_name[0].toUpperCase();
    }
    return 'U';
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Profile header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitial()}</Text>
        </View>
        <Text style={styles.nameDisplay}>
          {driver?.first_name} {driver?.last_name}
        </Text>
      </View>

      {/* White card with fields + logout */}
      <View style={styles.formCard}>
        <View>
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Name</Text>
            <Text style={[styles.fieldText, styles.fieldTextCapitalize]}>
              {driver?.first_name} {driver?.last_name}
            </Text>
          </View>
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Email</Text>
            <Text style={styles.fieldText}>{driver?.email || ''}</Text>
          </View>
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Phone</Text>
            <Text style={styles.fieldText}>
              {driver?.phone ? formatPhoneNumber(driver.phone) : ''}
            </Text>
          </View>
          <View style={styles.fieldContainerLast}>
            <Text style={styles.fieldLabel}>NPO</Text>
            <Text style={styles.fieldText}>{partnerName}</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          disabled={isLoggingOut}
          style={styles.logoutButton}
        >
          <Text style={styles.logoutButtonText}>
            {isLoggingOut ? 'Logging out...' : 'Logout'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
