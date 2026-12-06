import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Bid } from '../types';
import { STATUS_LABELS } from '../types';
import { daysUntilDue, formatDueDate, formatMoney } from '../data/sampleBids';

interface BidCardProps {
  bid: Bid;
  onPress: (bid: Bid) => void;
}

const STATUS_COLORS: Record<Bid['status'], string> = {
  watching: '#64748b',
  preparing: '#b45309',
  submitted: '#1d4ed8',
  awarded: '#15803d',
  'not-awarded': '#b91c1c',
  target: '#15803d',
  open: '#1d4ed8',
  'sub-only': '#7c3aed',
  'no-go': '#64748b',
  'closed-unknown': '#b45309',
};

export function BidCard({ bid, onPress }: BidCardProps) {
  const days = daysUntilDue(bid);
  const dueText =
    days < 0
      ? `Past due by ${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'}`
      : days === 0
        ? 'Due today'
        : `${days} day${days === 1 ? '' : 's'} left`;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      style={styles.card}
      onPress={() => onPress(bid)}
    >
      <View style={styles.topRow}>
        <Text style={styles.title} numberOfLines={2}>
          {bid.title}
        </Text>
        <View style={[styles.badge, { backgroundColor: STATUS_COLORS[bid.status] }]}>
          <Text style={styles.badgeText}>{STATUS_LABELS[bid.status]}</Text>
        </View>
      </View>
      <Text style={styles.agency}>{bid.agency}</Text>
      <View style={styles.metaRow}>
        <Text style={styles.meta}>Due {formatDueDate(bid.dueDate)}</Text>
        <Text style={[styles.meta, styles.due, days <= 3 && days >= 0 && styles.dueSoon]}>
          {dueText}
        </Text>
      </View>
      <View style={styles.metaRow}>
        <Text style={styles.meta}>{bid.category}</Text>
        <Text style={styles.value}>
          {bid.estimatedValue !== undefined
            ? formatMoney(bid.estimatedValue)
            : '—'}
        </Text>
      </View>
      {bid.priority === true ? (
        <Text style={styles.priority}>★ Priority</Text>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    marginHorizontal: 16,
    marginTop: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  agency: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  meta: {
    fontSize: 13,
    color: '#64748b',
  },
  due: {
    fontWeight: '600',
    color: '#334155',
  },
  dueSoon: {
    color: '#b91c1c',
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f766e',
  },
  priority: {
    fontSize: 13,
    fontWeight: '800',
    color: '#b45309',
    marginTop: 8,
  },
});
