import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import {
  ActionButton,
  AppText,
  LoadingState,
  Notice,
  Screen,
  StatusPill,
  Surface,
  TextField,
} from '@/components/portal-ui';
import { BrandColors } from '@/constants/theme';
import {
  getMyRequesterIdentity,
  submitRequesterIdentity,
  type RequesterIdentity,
  type RequesterIdentityInput,
} from '@/lib/requester-api';

type ProfileForm = RequesterIdentityInput;
const emptyForm: ProfileForm = {
  employeeCode: '',
  firstName: '',
  middleName: '',
  lastName: '',
  suffix: '',
  department: '',
  position: '',
  contactNumber: '',
};

export default function RequesterProfileScreen() {
  const [identity, setIdentity] = useState<RequesterIdentity | null>(null);
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const current = await getMyRequesterIdentity();
      setIdentity(current);
      setForm({
        employeeCode: current.employeeCode ?? '',
        firstName: current.firstName ?? '',
        middleName: current.middleName ?? '',
        lastName: current.lastName ?? '',
        suffix: current.suffix ?? '',
        department: current.department ?? '',
        position: current.position ?? '',
        contactNumber: current.contactNumber ?? '',
        pictureData: current.pictureData,
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load your profile.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  const update = (key: keyof ProfileForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const updated = await submitRequesterIdentity({
        ...form,
        employeeCode: form.employeeCode.trim(),
        firstName: form.firstName.trim(),
        middleName: form.middleName.trim(),
        lastName: form.lastName.trim(),
        suffix: form.suffix.trim(),
        department: form.department.trim(),
        position: form.position.trim(),
        contactNumber: form.contactNumber.trim(),
        pictureData: identity?.pictureData ?? null,
      });
      setIdentity(updated);
      setMessage('Your identity details were submitted. GSO will review your information.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not submit your requester profile.');
    } finally {
      setSaving(false);
    }
  };

  const editable = identity?.status !== 'Pending' && identity?.status !== 'Verified';

  return (
    <Screen
      title="Requester Profile"
      subtitle="Your employee details are used to verify eligibility for requester services."
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={BrandColors.navy} />}>
      {error ? <Notice message={error} /> : null}
      {message ? <Notice tone="success" message={message} /> : null}
      {loading ? <LoadingState label="Loading your profile…" /> : identity ? (
        <>
          <Surface>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <AppText style={{ fontFamily: 'JakartaBold', fontSize: 12 }}>Verification status</AppText>
                <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>
                  {identity.submittedAt ? `Submitted ${new Date(identity.submittedAt).toLocaleDateString('en-PH')}` : 'No submission yet'}
                </AppText>
              </View>
              <StatusPill status={identity.status} />
            </View>
            {identity.reviewNote ? <Notice tone="info" message={identity.reviewNote} /> : null}
            {identity.status === 'Pending' ? (
              <AppText style={{ color: BrandColors.textSecondary, fontSize: 10, lineHeight: 16 }}>
                Your information is with GSO for review. You can update it after the review is complete.
              </AppText>
            ) : null}
            {identity.status === 'Verified' ? (
              <AppText style={{ color: BrandColors.textSecondary, fontSize: 10, lineHeight: 16 }}>
                Your identity is verified. Contact the GSO office if you need to change your employee details.
              </AppText>
            ) : null}
          </Surface>

          <Surface>
            <AppText style={{ fontFamily: 'JakartaBold', fontSize: 13 }}>Employee details</AppText>
            <TextField label="Employee number" value={form.employeeCode} onChangeText={(value) => update('employeeCode', value)} editable={editable} maxLength={40} />
            <TextField label="First name" value={form.firstName} onChangeText={(value) => update('firstName', value)} editable={editable} maxLength={100} />
            <TextField label="Middle name (optional)" value={form.middleName} onChangeText={(value) => update('middleName', value)} editable={editable} maxLength={100} />
            <TextField label="Surname" value={form.lastName} onChangeText={(value) => update('lastName', value)} editable={editable} maxLength={100} />
            <TextField label="Suffix (optional)" value={form.suffix} onChangeText={(value) => update('suffix', value)} editable={editable} maxLength={40} />
            <TextField label="Department / office" value={form.department} onChangeText={(value) => update('department', value)} editable={editable} maxLength={120} />
            <TextField label="Position" value={form.position} onChangeText={(value) => update('position', value)} editable={editable} maxLength={120} />
            <TextField
              label="Contact number"
              value={form.contactNumber}
              onChangeText={(value) => update('contactNumber', value)}
              editable={editable}
              keyboardType="phone-pad"
              maxLength={30}
              placeholder="+63 9XX XXX XXXX"
            />
            {editable ? <ActionButton title="Submit for verification" onPress={() => void save()} loading={saving} /> : null}
          </Surface>
        </>
      ) : (
        <Surface>
          <AppText style={{ color: BrandColors.textSecondary, fontSize: 10 }}>
            Your identity profile is not available. Refresh or contact the requester desk if this continues.
          </AppText>
        </Surface>
      )}
    </Screen>
  );
}
