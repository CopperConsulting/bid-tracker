import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { STATUS_LABELS, type BidFilter, type BidStatus } from '../types';

interface FilterBarProps {
  /** Statuses present in the loaded data, in display order. */
  filters: BidFilter[];
  active: BidFilter;
  counts: Record<BidFilter, number>;
  onSelect: (filter: BidFilter) => void;
}

export function FilterBar({ filters, active, counts, onSelect }: FilterBarProps) {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {filters.map((filter) => {
          const label = filter === 'all' ? 'All' : STATUS_LABELS[filter as BidStatus];
          const selected = active === filter;
          return (
            <TouchableOpacity
              key={filter}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => onSelect(filter)}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                {label} ({counts[filter]})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 10,
  },
  row: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#94a3b8',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fff',
  },
  chipSelected: {
    backgroundColor: '#0f766e',
    borderColor: '#0f766e',
  },
  chipText: {
    fontSize: 14,
    color: '#334155',
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#fff',
  },
});
