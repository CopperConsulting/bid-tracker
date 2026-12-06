import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { STATUS_LABELS, type Bid, type BidStatus } from '../types';
import { daysUntilDue, formatDueDate, formatMoney } from '../data/sampleBids';

interface BidDetailProps {
  bid: Bid;
  /** Statuses present in the loaded data — the only ones offered here. */
  availableStatuses: BidStatus[];
  onBack: () => void;
  onChangeStatus: (bidId: string, status: BidStatus) => void;
}

export function BidDetail({ bid, availableStatuses, onBack, onChangeStatus }: BidDetailProps) {
  const days = daysUntilDue(bid);
  const dueText =
    days < 0
      ? `Past due by ${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'}`
      : days === 0
        ? 'Due today'
        : `${days} day${days === 1 ? '' : 's'} until due`;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity
        accessibilityRole="button"
        style={styles.backButton}
        onPress={onBack}
      >
        <Text style={styles.backText}>‹ Back to bids</Text>
      </TouchableOpacity>

      <Text style={styles.id}>
        {bid.id}
        {bid.priority === true ? ' · ★ Priority' : ''}
        {bid.sourceFile ? ' · Live bid' : ' · Sample bid'}
      </Text>
      <Text style={styles.title}>{bid.title}</Text>
      <Text style={styles.agency}>{bid.agency}</Text>

      <View style={styles.facts}>
        <Fact label="Category" value={bid.category} />
        <Fact label="Due date" value={`${formatDueDate(bid.dueDate)} (${dueText})`} />
        <Fact
          label="Estimated value"
          value={
            bid.estimatedValue !== undefined
              ? formatMoney(bid.estimatedValue)
              : 'Not listed'
          }
        />
        <Fact label="Status" value={STATUS_LABELS[bid.status]} />
        {bid.kind ? <Fact label="Kind" value={bid.kind} /> : null}
        {bid.sourceFile ? <Fact label="Ops file" value={bid.sourceFile} /> : null}
      </View>

      {bid.description ? (
        <>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.body}>{bid.description}</Text>
        </>
      ) : null}

      <Text style={styles.sectionTitle}>Notes</Text>
      <Text style={styles.body}>{bid.notes}</Text>

      <Text style={styles.sectionTitle}>Update status</Text>
      <View style={styles.statusGrid}>
        {availableStatuses.map((status) => {
          const selected = bid.status === status;
          return (
            <TouchableOpacity
              key={status}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.statusButton, selected && styles.statusButtonSelected]}
              onPress={() => onChangeStatus(bid.id, status)}
            >
              <Text
                style={[styles.statusButtonText, selected && styles.statusButtonTextSelected]}
              >
                {STATUS_LABELS[status]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={styles.hint}>
        Status changes are kept in memory for this session only — they are
        not saved, sent, or submitted anywhere. This app never submits a bid;
        submission always waits for the owner&apos;s explicit approval for
        that specific bid.
      </Text>
    </ScrollView>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.factRow}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  backText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f766e',
  },
  id: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 6,
  },
  agency: {
    fontSize: 16,
    color: '#475569',
    marginTop: 4,
  },
  facts: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  factRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  factLabel: {
    fontSize: 14,
    color: '#64748b',
  },
  factValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'right',
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 20,
    marginBottom: 6,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusButton: {
    borderWidth: 1,
    borderColor: '#94a3b8',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  statusButtonSelected: {
    backgroundColor: '#0f766e',
    borderColor: '#0f766e',
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  statusButtonTextSelected: {
    color: '#fff',
  },
  hint: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 16,
    lineHeight: 18,
  },
});
