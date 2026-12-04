import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, RefreshControl, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import {
  ActionButton,
  AppText,
  EmptyState,
  LoadingState,
  Notice,
  Screen,
  SectionHeading,
  StatusPill,
  Surface,
  TextField,
} from '@/components/portal-ui';
import { BrandColors } from '@/constants/theme';
import {
  getMyRequesterIdentity,
  listCatalogAssets,
  submitRequest,
  type CatalogAsset,
  type RequesterIdentity,
} from '@/lib/requester-api';

type BorrowingItem = { itemId: string; quantity: number };
const localDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const isCalendarDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

export default function NewBorrowingRequestScreen() {
  const router = useRouter();
  const [identity, setIdentity] = useState<RequesterIdentity | null>(null);
  const [assets, setAssets] = useState<CatalogAsset[]>([]);
  const [selected, setSelected] = useState<BorrowingItem[]>([]);
  const [search, setSearch] = useState('');
  const [purpose, setPurpose] = useState('');
  const [otherPurpose, setOtherPurpose] = useState('');
  const [neededDate, setNeededDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [location, setLocation] = useState('');
  const [returnName, setReturnName] = useState('');
  const [returnContact, setReturnContact] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const [currentIdentity, catalog] = await Promise.all([
        getMyRequesterIdentity(),
        listCatalogAssets(),
      ]);
      setIdentity(currentIdentity);
      setAssets(catalog.filter((asset) =>
        asset.trackingMode === 'quantity'
        && asset.issueBehavior === 'returnable'
        && asset.availableQuantity > 0,
      ));
      setReturnName((current) => current || `${currentIdentity.firstName} ${currentIdentity.lastName}`.trim());
      setReturnContact((current) => current || currentIdentity.contactNumber);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load the borrowing form.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void load();
  }, [load]));

  const filteredAssets = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return assets;
    return assets.filter((asset) =>
      `${asset.name} ${asset.itemCode} ${asset.category} ${asset.description}`.toLowerCase().includes(query),
    );
  }, [assets, search]);

  const setQuantity = (itemId: string, quantity: number) => {
    const asset = assets.find((entry) => entry.id === itemId);
    if (!asset) return;
    if (quantity <= 0) {
      setSelected((current) => current.filter((item) => item.itemId !== itemId));
      return;
    }
    if (quantity > asset.availableQuantity) {
      setError(`Only ${asset.availableQuantity} ${asset.unitOfMeasure} of ${asset.name} are currently available.`);
      return;
    }
    setError('');
    setSelected((current) => {
      const existing = current.find((item) => item.itemId === itemId);
      return existing
        ? current.map((item) => item.itemId === itemId ? { ...item, quantity } : item)
        : [...current, { itemId, quantity }];
    });
  };

  const submit = async () => {
    setError('');
    if (identity?.status !== 'Verified') {
      setError('Requester identity verification is required before submitting a request.');
      return;
    }
    if (selected.length === 0) {
      setError('Select at least one available item.');
      return;
    }
    if (selected.length > 25) {
      setError('A borrowing request can include up to 25 different items.');
      return;
    }
    if (!purpose.trim()) {
      setError('Enter the purpose for borrowing.');
      return;
    }
    if (purpose.trim().toLowerCase() === 'other' && !otherPurpose.trim()) {
      setError('Please specify the purpose.');
      return;
    }
    const today = localDate();
    if (!isCalendarDate(neededDate) || neededDate < today) {
      setError('Enter a valid needed date that is today or later (YYYY-MM-DD).');
      return;
    }
    if (!isCalendarDate(returnDate) || returnDate < neededDate) {
      setError('Enter a valid expected return date on or after the needed date (YYYY-MM-DD).');
      return;
    }
    if (!location.trim()) {
      setError('Enter where the items will be used.');
      return;
    }
    if (!returnName.trim()) {
      setError('Enter the person responsible for returning the items.');
      return;
    }
    const digits = returnContact.replace(/\D/g, '');
    if (!/^[+0-9().\s-]{7,40}$/.test(returnContact) || digits.length < 7) {
      setError('Enter a valid return contact number.');
      return;
    }

    setSaving(true);
    try {
      const isOtherPurpose = purpose.trim().toLowerCase() === 'other';
      await submitRequest('BORROWING', {
        purpose: isOtherPurpose ? 'Other' : purpose.trim(),
        ...(isOtherPurpose ? { otherPurpose: otherPurpose.trim() } : {}),
        neededDate,
        returnDate,
        useLocation: location.trim(),
        returnResponsibleName: returnName.trim(),
        returnResponsibleContact: returnContact.trim(),
        remarks: remarks.trim(),
        items: selected.map((item) => ({ ...item })),
      });
      Alert.alert('Request submitted', 'Your borrowing request was sent to GSO for review.', [
        { text: 'View my requests', onPress: () => router.replace('/(requester)/(tabs)/requests') },
      ]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not submit the borrowing request.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Request to Borrow"
      subtitle="Borrow reusable, returnable assets that are currently available in the catalog."
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={BrandColors.navy} />}>
      {error ? <Notice message={error} /> : null}
      {loading ? <LoadingState label="Loading available assets…" /> : (
        <>
          {identity?.status !== 'Verified' ? (
            <Surface>
              <StatusPill status={identity?.status ?? 'Incomplete'} />
              <Notice
                tone="info"
                message={identity?.status === 'Pending'
                  ? 'Your identity is awaiting GSO review. Request creation will be available after verification.'
                  : 'Complete your requester profile and wait for verification before creating a request.'}
              />
              <ActionButton title="Open requester profile" onPress={() => router.push('/(requester)/profile')} secondary />
            </Surface>
          ) : (
            <>
              <Surface>
                <SectionHeading title="1. Select available assets" />
                <TextField label="Search catalog" value={search} onChangeText={setSearch} placeholder="Search by item, code, or category" />
                {filteredAssets.length === 0 ? (
                  <EmptyState
                    title={assets.length ? 'No matching assets' : 'No borrowable assets available'}
                    description={assets.length ? 'Try another search phrase.' : 'Only available reusable assets can be borrowed. Check again later or contact GSO.'}
                  />
                ) : filteredAssets.map((asset) => {
                  const quantity = selected.find((item) => item.itemId === asset.id)?.quantity ?? 0;
                  return (
                    <View key={asset.id} style={{ gap: 8, borderTopWidth: 1, borderTopColor: '#EEF2F7', paddingTop: 11 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                        <View style={{ flex: 1, gap: 3 }}>
                          <AppText style={{ fontFamily: 'JakartaBold', fontSize: 11 }}>{asset.name}</AppText>
                          <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>
                            {asset.itemCode} · {asset.category || 'Uncategorized'}
                          </AppText>
                        </View>
                        <AppText style={{ color: BrandColors.navy, fontFamily: 'JakartaBold', fontSize: 9 }}>
                          {asset.availableQuantity} {asset.unitOfMeasure} available
                        </AppText>
                      </View>
                      {asset.description ? (
                        <AppText style={{ color: BrandColors.textSecondary, fontSize: 9 }}>{asset.description}</AppText>
                      ) : null}
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }}>
                        <Pressable
                          onPress={() => setQuantity(asset.id, quantity - 1)}
                          disabled={quantity === 0}
                          accessibilityRole="button"
                          accessibilityLabel={`Remove one ${asset.name}`}
                          style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: '#DCE3ED' }}>
                          <AppText style={{ fontFamily: 'JakartaBold', fontSize: 17 }}>−</AppText>
                        </Pressable>
                        <AppText style={{ minWidth: 20, fontFamily: 'JakartaBold', fontSize: 12, textAlign: 'center' }}>{quantity}</AppText>
                        <Pressable
                          onPress={() => setQuantity(asset.id, quantity + 1)}
                          disabled={quantity >= asset.availableQuantity}
                          accessibilityRole="button"
                          accessibilityLabel={`Add one ${asset.name}`}
                          style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: '#DCE3ED' }}>
                          <AppText style={{ fontFamily: 'JakartaBold', fontSize: 17 }}>+</AppText>
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </Surface>

              <Surface>
                <SectionHeading title="2. Borrowing details" />
                <TextField label="Purpose" value={purpose} onChangeText={setPurpose} maxLength={100} placeholder="Class activity, office work, event…" />
                {purpose.trim().toLowerCase() === 'other' ? (
                  <TextField label="Specify purpose" value={otherPurpose} onChangeText={setOtherPurpose} multiline maxLength={1900} />
                ) : null}
                <TextField
                  label="Date needed (YYYY-MM-DD)"
                  value={neededDate}
                  onChangeText={setNeededDate}
                  placeholder={localDate()}
                  keyboardType="numbers-and-punctuation"
                  maxLength={10}
                />
                <TextField
                  label="Expected return date (YYYY-MM-DD)"
                  value={returnDate}
                  onChangeText={setReturnDate}
                  placeholder={neededDate || localDate()}
                  keyboardType="numbers-and-punctuation"
                  maxLength={10}
                />
                <TextField label="Place of use" value={location} onChangeText={setLocation} maxLength={250} placeholder="Building, office, room, or event location" />
                <TextField label="Person responsible for return" value={returnName} onChangeText={setReturnName} maxLength={200} />
                <TextField
                  label="Return contact number"
                  value={returnContact}
                  onChangeText={setReturnContact}
                  keyboardType="phone-pad"
                  maxLength={40}
                  placeholder="+63 9XX XXX XXXX"
                />
                <TextField label="Additional details (optional)" value={remarks} onChangeText={setRemarks} multiline maxLength={2000} />
              </Surface>

              <Surface>
                <SectionHeading title="3. Review" />
                {selected.length ? selected.map((item) => {
                  const asset = assets.find((entry) => entry.id === item.itemId);
                  return (
                    <View key={item.itemId} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                      <AppText style={{ flex: 1, fontSize: 10 }}>{asset?.name ?? 'Catalog asset'}</AppText>
                      <AppText style={{ fontFamily: 'JakartaBold', fontSize: 10 }}>Qty {item.quantity}</AppText>
                    </View>
                  );
                }) : <AppText style={{ color: BrandColors.textSecondary, fontSize: 10 }}>Select at least one catalog item above.</AppText>}
                <ActionButton title="Submit borrowing request" onPress={() => void submit()} loading={saving} disabled={selected.length === 0} />
              </Surface>
            </>
          )}
        </>
      )}
    </Screen>
  );
}
