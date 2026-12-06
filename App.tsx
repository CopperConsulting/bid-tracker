import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import type { Bid, BidFilter, BidStatus } from './src/types';
import { OPS_STATUSES, SAMPLE_STATUSES } from './src/types';
import { SAMPLE_DATA_NOTICE } from './src/data/sampleBids';
import { loadBids, type BidSourceKind } from './src/data/bidSource';
import { FilterBar } from './src/components/FilterBar';
import { BidCard } from './src/components/BidCard';
import { BidDetail } from './src/components/BidDetail';

/**
 * Copper Bid Tracker — a small bid-tracking app for Copper Consulting Agency.
 *
 * Built and tested, NOT deployed to any app store. This is a BUSINESS tool
 * first: in live mode it shows real bid listings loaded from a bids file in
 * the ops JSON shape (LaPAC / BidNet Direct / BidExpress / Source Louisiana,
 * via the ops tooling). With no feed configured it runs on bundled SAMPLE
 * data (fictional bids, fictional agencies) as the offline demo — see
 * src/data/bidSource.ts and src/data/sampleBids.ts.
 */
export default function App() {
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<BidSourceKind>('sample');
  const [sourceLabel, setSourceLabel] = useState('bundled sample data');
  const [fallbackReason, setFallbackReason] = useState<string | undefined>();
  const [skipped, setSkipped] = useState(0);
  const [filter, setFilter] = useState<BidFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadBids().then((loaded) => {
      if (cancelled) return;
      setBids(loaded.bids);
      setSource(loaded.source);
      setSourceLabel(loaded.sourceLabel);
      setFallbackReason(loaded.fallbackReason);
      setSkipped(loaded.skipped ?? 0);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Statuses actually present in the loaded data, in canonical order. */
  const availableStatuses = useMemo(() => {
    const canonical =
      source === 'live' ? OPS_STATUSES : SAMPLE_STATUSES;
    const present = new Set(bids.map((bid) => bid.status));
    return canonical.filter((status) => present.has(status));
  }, [bids, source]);

  const counts = useMemo(() => {
    const result: Record<BidFilter, number> = {
      all: bids.length,
      watching: 0,
      preparing: 0,
      submitted: 0,
      awarded: 0,
      'not-awarded': 0,
      target: 0,
      open: 0,
      'sub-only': 0,
      'no-go': 0,
      'closed-unknown': 0,
    };
    for (const bid of bids) {
      result[bid.status] += 1;
    }
    return result;
  }, [bids]);

  const visibleBids = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bids
      .filter((bid) => (filter === 'all' ? true : bid.status === filter))
      .filter((bid) =>
        q === ''
          ? true
          : `${bid.title} ${bid.agency} ${bid.category} ${bid.id}`
              .toLowerCase()
              .includes(q),
      )
      .slice()
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [bids, filter, query]);

  const selectedBid = selectedId
    ? (bids.find((bid) => bid.id === selectedId) ?? null)
    : null;

  const changeStatus = (bidId: string, status: BidStatus) => {
    setBids((current) =>
      current.map((bid) => (bid.id === bidId ? { ...bid, status } : bid)),
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="auto" />
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#0f766e" />
          <Text style={styles.loadingText}>Loading bids…</Text>
        </View>
      ) : selectedBid ? (
        <BidDetail
          bid={selectedBid}
          availableStatuses={availableStatuses}
          onBack={() => setSelectedId(null)}
          onChangeStatus={changeStatus}
        />
      ) : (
        <View style={styles.listScreen}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Copper Bid Tracker</Text>
            <Text style={styles.headerSub}>Copper Consulting Agency · Baton Rouge, LA</Text>
          </View>

          {source === 'live' ? (
            <View style={styles.liveBanner}>
              <Text style={styles.liveBannerText}>
                ● LIVE DATA · {bids.length} bids · source: {sourceLabel}
              </Text>
              {skipped > 0 ? (
                <Text style={styles.liveBannerSub}>
                  {skipped} feed {skipped === 1 ? 'entry' : 'entries'} failed
                  validation and {skipped === 1 ? 'was' : 'were'} skipped.
                </Text>
              ) : null}
            </View>
          ) : (
            <View style={styles.sampleBanner}>
              <Text style={styles.sampleBannerText}>
                SAMPLE DATA · {bids.length} sample bids
              </Text>
              <Text style={styles.sampleBannerSub}>{SAMPLE_DATA_NOTICE}</Text>
              {fallbackReason ? (
                <Text style={styles.sampleBannerSub}>{fallbackReason}</Text>
              ) : null}
            </View>
          )}

          <TextInput
            style={styles.search}
            placeholder="Search bids, agencies, categories…"
            value={query}
            onChangeText={setQuery}
            clearButtonMode="while-editing"
            accessibilityLabel="Search bids"
          />

          <FilterBar
            filters={['all', ...availableStatuses]}
            active={filter}
            counts={counts}
            onSelect={setFilter}
          />

          <FlatList
            data={visibleBids}
            keyExtractor={(bid) => bid.id}
            renderItem={({ item }) => (
              <BidCard bid={item} onPress={(bid) => setSelectedId(bid.id)} />
            )}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <Text style={styles.empty}>
                No bids match this filter{query ? ' and search' : ''}.
              </Text>
            }
          />

          <Text style={styles.footer}>
            {visibleBids.length} of {bids.length}{' '}
            {source === 'live' ? 'live' : 'sample'} bids · sorted by due date
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  listScreen: {
    flex: 1,
  },
  header: {
    backgroundColor: '#0f766e',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
  },
  headerSub: {
    fontSize: 13,
    color: '#ccfbf1',
    marginTop: 2,
  },
  sampleBanner: {
    backgroundColor: '#fef3c7',
    borderBottomWidth: 1,
    borderBottomColor: '#fcd34d',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sampleBannerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400e',
  },
  sampleBannerSub: {
    fontSize: 12,
    color: '#92400e',
    marginTop: 2,
    lineHeight: 16,
  },
  liveBanner: {
    backgroundColor: '#dcfce7',
    borderBottomWidth: 1,
    borderBottomColor: '#86efac',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  liveBannerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#166534',
  },
  liveBannerSub: {
    fontSize: 12,
    color: '#166534',
    marginTop: 2,
    lineHeight: 16,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#475569',
  },
  search: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0f172a',
  },
  listContent: {
    paddingBottom: 12,
  },
  empty: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: 15,
    marginTop: 32,
    paddingHorizontal: 24,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#94a3b8',
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
});
