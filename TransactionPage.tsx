import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Platform, StyleSheet, Animated, Alert, Pressable } from 'react-native';
import { router } from 'expo-router';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Ionicons } from '@expo/vector-icons';
import { getTheme, FONT_SIZES, SPACING, RADIUS, SHADOW, COLORS } from '../constants/theme'; // Adjust path if needed
import { useColorScheme } from '../hooks/use-color-scheme'; // Adjust path if needed
import transactionData from './transactionData'; // Adjust path if needed
import BatchTransaction from './BatchTransaction'; // Fixed typo: BatchTrancsaction -> BatchTransaction

// Define the TransactionItem interface for type safety
interface TransactionItem {
  id: number;
  amount: string;
  transactionDate: string;
  cardType: string;
  paymentInformation: string;
  entryMode: string;
  batchReference: string;
  authCode: string;
  acquirerReference: string;
}

const formatDate = (date: Date | null): string => {
  if (!date) return 'dd/mm/yyyy';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const parseDate = (dateStr: string): Date | null => {
  const parts = dateStr.split('/');
  if (parts.length !== 3) return null;
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const year = parseInt(parts[2], 10);
  return new Date(year, month, day);
};

const TransactionPage = () => {
  const themeMode = useColorScheme() as 'light' | 'dark';
  const theme = getTheme(themeMode);

  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [fromDateText, setFromDateText] = useState('');
  const [toDateText, setToDateText] = useState('');
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);
  const [transactions, setTransactions] = useState<TransactionItem[]>(transactionData);
  const [filteredTransactions, setFilteredTransactions] = useState<TransactionItem[]>(transactionData);
  const [filterType, setFilterType] = useState('all'); // 'all', 'card'
  const slideAnim = useRef(new Animated.Value(-200)).current; // Start off-screen
  const [showSearch, setShowSearch] = useState(false);

  // Toggle search bar with animation
  const toggleSearch = () => {
    if (showSearch) {
      // Hide search
      Animated.timing(slideAnim, {
        toValue: -200,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setShowSearch(false));
    } else {
      // Show search
      setShowSearch(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  // Hide search when tapping outside
  const hideSearchOnOutsideTap = () => {
    if (showSearch) {
      toggleSearch();
    }
  };

  useEffect(() => {
    let filtered = [...transactions];

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime());

    // Filter by date range
    if (fromDate || toDate) {
      filtered = filtered.filter((tx) => {
        const txDate = new Date(tx.transactionDate);
        const startCheck = fromDate ? txDate >= fromDate : true;
        const endCheck = toDate ? txDate <= toDate : true;
        return startCheck && endCheck;
      });
      // Sort filtered results by date descending
      filtered.sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime());
    }

    // Filter by type
    if (filterType === 'card') {
      filtered = filtered.filter((tx) => tx.cardType !== '');
    }

    // Search (simple: in amount or date)
    if (search) {
      const lowerSearch = search.toLowerCase();
      filtered = filtered.filter((tx) =>
        tx.amount.toString().includes(lowerSearch) ||
        tx.transactionDate.toLowerCase().includes(lowerSearch)
      );
    }

    setFilteredTransactions(filtered);
  }, [fromDate, toDate, search, filterType, transactions]);

  const onFromChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || fromDate;
    setShowFromPicker(Platform.OS === 'android');
    setFromDate(currentDate);
  };

  const onToChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || toDate;
    setShowToPicker(Platform.OS === 'android');
    setToDate(currentDate);
  };

  const getStatusBackgroundColor = (status: string) => {
    switch (status) {
      case 'Payment Ok':
        return '#006400'; // Dark green shade
      case 'Pending':
        return '#FF4500'; // Dark orange shade
      case 'Disturbed':
        return '#800000'; // Dark maroon
      default:
        return '#808080'; // Default gray
    }
  };

  const renderTransaction = ({ item }: { item: TransactionItem }) => (
    <View style={[styles.transactionItem, { backgroundColor: theme.card }]}>
      <Text style={[styles.transactionText, { color: theme.text }]}>Amount: {item.amount}</Text>
      <Text style={[styles.transactionText, { color: theme.text }]}>Date: {item.transactionDate}</Text>
      <Text style={[styles.transactionText, { color: theme.text }]}>Card Type: {item.cardType}</Text>
      <View style={[styles.paymentButton, { backgroundColor: getStatusBackgroundColor(item.paymentInformation) }]}>
        <Text style={styles.paymentButtonText}>{item.paymentInformation}</Text>
      </View>
      <Text style={[styles.transactionText, { color: theme.text }]}>Entry Mode: {item.entryMode}</Text>
      <Text style={[styles.transactionText, { color: theme.text }]}>Batch Reference: {item.batchReference}</Text>
      <Text style={[styles.transactionText, { color: theme.text }]}>Auth Code: {item.authCode}</Text>
      <Text style={[styles.transactionText, { color: theme.text }]}>Acquirer Reference: {item.acquirerReference}</Text>
    </View>
  );

  return (
    <Pressable onPress={hideSearchOnOutsideTap}>
      <View style={[styles.container, { backgroundColor: '#1a0d2e' }]}> {/* Darker blue purple background */}
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerText, { color: theme.text }]}>Transaction</Text>
          <TouchableOpacity onPress={toggleSearch} style={styles.searchIconHeader}>
            <Ionicons name="search" size={24} color={theme.icon} />
          </TouchableOpacity>
          {showSearch && (
            <Animated.View style={[styles.slidingSearch, { transform: [{ translateX: slideAnim }], backgroundColor: theme.card }]}>
              <TextInput
                style={[styles.slidingSearchInput, { color: theme.text }]}
                placeholder="Search transactions..."
                value={search}
                onChangeText={setSearch}
                placeholderTextColor={theme.placeholder}
                autoFocus={true}
              />
            </Animated.View>
          )}
        </View>

        {/* Description */}
        <Text style={[styles.description, { color: theme.subText }]}>
          View and filter your transactions by date, type, and more.
        </Text>

        {/* Date Selectors */}
        <View style={styles.dateContainer}>
          <View style={styles.dateInputContainer}>
            <Text style={[styles.dateLabel, { color: theme.subText }]}>From:</Text>
            <TextInput
              style={[styles.dateInput, { backgroundColor: theme.card, color: theme.text }]}
              placeholder="dd/mm/yyyy"
              value={fromDateText}
              onChangeText={(text) => {
                setFromDateText(text);
                const parsed = parseDate(text);
                if (parsed) setFromDate(parsed);
              }}
              placeholderTextColor={theme.placeholder}
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.calendarButton} onPress={() => setShowFromPicker(true)}>
              <Ionicons name="calendar" size={20} color={theme.icon} />
            </TouchableOpacity>
          </View>

          <View style={styles.dateInputContainer}>
            <Text style={[styles.dateLabel, { color: theme.subText }]}>To:</Text>
            <TextInput
              style={[styles.dateInput, { backgroundColor: theme.card, color: theme.text }]}
              placeholder="dd/mm/yyyy"
              value={toDateText}
              onChangeText={(text) => {
                setToDateText(text);
                const parsed = parseDate(text);
                if (parsed) setToDate(parsed);
              }}
              placeholderTextColor={theme.placeholder}
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.calendarButton} onPress={() => setShowToPicker(true)}>
              <Ionicons name="calendar" size={20} color={theme.icon} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Date Time Picker Modals */}
        <DateTimePickerModal
          isVisible={showFromPicker}
          mode="date"
          onConfirm={(date) => {
            console.log('From date confirmed:', date);
            setFromDate(date);
            setFromDateText(formatDate(date));
            setShowFromPicker(false);
          }}
          onCancel={() => {
            console.log('From date picker cancelled');
            setShowFromPicker(false);
          }}
        />

        <DateTimePickerModal
          isVisible={showToPicker}
          mode="date"
          onConfirm={(date) => {
            setToDate(date);
            setToDateText(formatDate(date));
            setShowToPicker(false);
          }}
          onCancel={() => setShowToPicker(false)}
        />

        {/* Filter Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.filterButton, { backgroundColor: '#000033' }]} // Black dark blue
            onPress={() => {
              setFilterType('all');
              hideSearchOnOutsideTap();
            }}
          >
            <Text style={[styles.buttonText, { color: 'white' }]}>All Transactions</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, { backgroundColor: '#000033' }]} // Black dark blue
            onPress={() => {
              setFilterType('card');
              hideSearchOnOutsideTap();
            }}
          >
            <Text style={[styles.buttonText, { color: 'white' }]}>Card Transactions</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, { backgroundColor: '#000033' }]} // Black dark blue
            onPress={() => {
              router.push('/BatchTransaction'); // Navigate to BatchTransaction screen
              hideSearchOnOutsideTap();
            }}
          >
            <Text style={[styles.buttonText, { color: 'white' }]}>Batch Transaction</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, { backgroundColor: '#000033' }]} // Black dark blue
            onPress={() => {
              Alert.alert('Export', 'Exporting transactions...');
              hideSearchOnOutsideTap();
            }}
          >
            <Text style={[styles.buttonText, { color: 'white' }]}>Export</Text>
          </TouchableOpacity>
        </View>

        {/* Transactions List */}
        <FlatList
          data={filteredTransactions}
          renderItem={renderTransaction}
          keyExtractor={(item) => item.id.toString()}
          style={styles.list}
        />
      </View>
    </Pressable>
  );
};

// Single StyleSheet.create outside the component for performance
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  searchIconHeader: {
    padding: SPACING.sm,
  },
  slidingSearch: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 200,
    height: 40,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    shadowOpacity: 0.1,
    shadowRadius: SHADOW.light.shadowRadius,
    elevation: SHADOW.light.elevation,
  },
  slidingSearchInput: {
    paddingHorizontal: SPACING.md,
    fontSize: FONT_SIZES.md,
  },
  headerText: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
  },
  description: {
    fontSize: FONT_SIZES.md,
    marginBottom: SPACING.md,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  dateInputContainer: {
    flex: 1,
    marginHorizontal: SPACING.sm,
  },
  dateLabel: {
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.xs,
  },
  dateInput: {
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    fontSize: FONT_SIZES.md,
    shadowOpacity: 0.1,
    shadowRadius: SHADOW.light.shadowRadius,
    elevation: SHADOW.light.elevation,
  },
  calendarButton: {
    position: 'absolute',
    right: SPACING.sm,
    top: '50%',
    transform: [{ translateY: -10 }],
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  filterButton: {
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    minWidth: '45%',
    alignItems: 'center',
    shadowOpacity: 0.1,
    shadowRadius: SHADOW.light.shadowRadius,
    elevation: SHADOW.light.elevation,
  },
  buttonText: {
    fontSize: FONT_SIZES.sm,
  },
  list: {
    flex: 1,
  },
  transactionItem: {
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    shadowOpacity: 0.1,
    shadowRadius: SHADOW.light.shadowRadius,
    elevation: SHADOW.light.elevation,
  },
  transactionText: {
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.xs,
  },
  paymentButton: {
    borderRadius: RADIUS.sm,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    alignSelf: 'flex-start',
    marginBottom: SPACING.xs,
  },
  paymentButtonText: {
    color: 'white',
    fontSize: FONT_SIZES.sm,
    fontWeight: 'bold',
  },
});

export default TransactionPage;