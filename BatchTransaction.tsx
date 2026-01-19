// Updated BatchTransaction.tsx for React Native
// - Converted to React Native components (View, Text, TextInput, FlatList, etc.)
// - Uses react-native-modal-datetime-picker for date selection
// - Export functionality simulated with Alert (for now, as CSV export in RN requires additional libraries)
// - Data structure ready for API integration later
// - Uses dummy data from transactionData.js for now

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert, Platform, Animated, Pressable } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import { getTheme, FONT_SIZES, SPACING, RADIUS, SHADOW, COLORS } from '../constants/theme';
import { useColorScheme } from '../hooks/use-color-scheme';
import transactionData from './transactionData'; // Dummy data

interface Transaction {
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

const BatchTransaction: React.FC = () => {
    const themeMode = useColorScheme() as 'light' | 'dark';
    const theme = getTheme(themeMode);

    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [loading, setLoading] = useState(true);
    const slideAnim = useRef(new Animated.Value(-200)).current; // Start off-screen
    const [showSearch, setShowSearch] = useState(false);

    // Simulate fetching batch transactions (API-ready: uncomment fetch when API is available)
    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                // const response = await fetch('https://api.example.com/transactions'); // API URL here later
                // if (!response.ok) throw new Error('Failed to fetch');
                // const data: Transaction[] = await response.json();
                // setTransactions(data);
                // setFilteredTransactions(data);
                // For now, use dummy data
                setTransactions(transactionData);
                setFilteredTransactions(transactionData);
            } catch (error) {
                console.error('Error fetching transactions:', error);
                // Fallback to dummy data
                setTransactions(transactionData);
                setFilteredTransactions(transactionData);
            } finally {
                setLoading(false);
            }
        };
        fetchTransactions();
    }, []);

    // Filter and sort transactions based on search term and selected date
    useEffect(() => {
        let filtered = transactions.filter(tx =>
            tx.batchReference.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (selectedDate) {
            const selectedDateStr = formatDate(selectedDate);
            filtered = filtered.filter(tx => tx.transactionDate === selectedDateStr);
        }

        // Sort by date descending
        filtered.sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime());

        setFilteredTransactions(filtered);
    }, [searchTerm, selectedDate, transactions]);

    const handleExport = () => {
        // Simulate export: In a real app, use react-native-fs or expo-file-system to save CSV
        Alert.alert('Export', 'Exporting batch transactions... (Feature to be implemented with API)');
    };

    const renderTransaction = ({ item }: { item: Transaction }) => (
        <View style={[styles.transactionItem, { backgroundColor: theme.card }]}>
            <Text style={[styles.transactionText, { color: theme.text }]}>ID: {item.id}</Text>
            <Text style={[styles.transactionText, { color: theme.text }]}>Amount: {item.amount}</Text>
            <Text style={[styles.transactionText, { color: theme.text }]}>Date: {item.transactionDate}</Text>
            <Text style={[styles.transactionText, { color: theme.text }]}>Description: {item.paymentInformation}</Text>
            <Text style={[styles.transactionText, { color: theme.text }]}>Batch Reference: {item.batchReference}</Text>
        </View>
    );

    if (loading) return <View style={styles.loading}><Text>Loading transactions...</Text></View>;

    const toggleSearch = () => {
        if (showSearch) {
            Animated.timing(slideAnim, {
                toValue: -200,
                duration: 300,
                useNativeDriver: true,
            }).start(() => setShowSearch(false));
        } else {
            setShowSearch(true);
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }
    };

    const hideSearchOnOutsideTap = () => {
        if (showSearch) {
            toggleSearch();
        }
    };

    return (
        <Pressable onPress={hideSearchOnOutsideTap}>
            <View style={[styles.container, { backgroundColor: '#1a0d2e' }]}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={[styles.headerText, { color: theme.text }]}>Batch Transaction</Text>
                    <TouchableOpacity onPress={toggleSearch} style={styles.searchIconHeader}>
                        <Ionicons name="search" size={24} color={theme.text} />
                    </TouchableOpacity>
                </View>

                {/* Sliding Search Bar */}
                {showSearch && (
                    <Animated.View style={[styles.slidingSearch, { transform: [{ translateX: slideAnim }] }]}>
                        <TextInput
                            style={[styles.slidingSearchInput, { backgroundColor: theme.card, color: theme.text }]}
                            placeholder="Search by batch reference..."
                            value={searchTerm}
                            onChangeText={setSearchTerm}
                            placeholderTextColor={theme.placeholder}
                            autoFocus
                        />
                    </Animated.View>
                )}

                {/* Date Input */}
                <TextInput
                    style={[styles.dateInput, { backgroundColor: theme.card, color: theme.text }]}
                    placeholder="Enter date (dd/mm/yyyy) or select from picker"
                    value={selectedDate ? formatDate(selectedDate) : ''}
                    onChangeText={(text) => {
                        const parsedDate = parseDate(text);
                        setSelectedDate(parsedDate);
                    }}
                    placeholderTextColor={theme.placeholder}
                />

                {/* Buttons Row */}
                <View style={styles.buttonRow}>
                    {/* Date Picker */}
                    <TouchableOpacity style={[styles.dateButton, { backgroundColor: '#0d0a1a' }]} onPress={() => setShowDatePicker(true)}>
                        <Text style={styles.dateButtonText}>
                            Select Date
                        </Text>
                        <Ionicons name="calendar" size={20} color="white" />
                    </TouchableOpacity>

                    {/* Export Button */}
                    <TouchableOpacity style={[styles.exportButton, { backgroundColor: '#0d0a1a' }]} onPress={handleExport}>
                        <Text style={styles.exportButtonText}>Export</Text>
                    </TouchableOpacity>
                </View>

                <DateTimePickerModal
                    isVisible={showDatePicker}
                    mode="date"
                    onConfirm={(date) => {
                        setSelectedDate(date);
                        setShowDatePicker(false);
                    }}
                    onCancel={() => setShowDatePicker(false)}
                />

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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: SPACING.md,
    },
    loading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
    },
    searchInput: {
        borderRadius: RADIUS.sm,
        padding: SPACING.sm,
        fontSize: FONT_SIZES.md,
        marginBottom: SPACING.md,
        shadowOpacity: 0.1,
        shadowRadius: SHADOW.light,
        elevation: SHADOW.light,
    },
    dateButton: {
        backgroundColor: 'blue',
        borderRadius: RADIUS.md,
        padding: SPACING.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    dateButtonText: {
        color: 'white',
        fontSize: FONT_SIZES.md,
    },
    exportButton: {
        backgroundColor: 'blue',
        borderRadius: RADIUS.md,
        padding: SPACING.sm,
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    exportButtonText: {
        color: 'white',
        fontSize: FONT_SIZES.md,
    },
    list: {
        flex: 1,
    },
    transactionItem: {
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        marginBottom: SPACING.sm,
        shadowOpacity: 0.1,
        shadowRadius: SHADOW.light,
        elevation: SHADOW.light,
    },
    transactionText: {
        fontSize: FONT_SIZES.sm,
        marginBottom: SPACING.xs,
        color: 'white', // Override theme for purple background
    },
});

export default BatchTransaction;
