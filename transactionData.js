// transactionData.js
// Dummy data for testing
const transactionData = [
    {
        id: 1,
        amount: '$100.00',
        transactionDate: '2023-01-15',
        cardType: 'Debit',
        paymentInformation: 'Payment Ok',
        entryMode: 'Chip',
        batchReference: 'BATCH001',
        authCode: 'AUTH123',
        acquirerReference: 'ACQ456',
    },
    {
        id: 2,
        amount: '$50.00',
        transactionDate: '2023-01-16',
        cardType: 'Credit',
        paymentInformation: 'Pending',
        entryMode: 'Swipe',
        batchReference: 'BATCH002',
        authCode: 'AUTH124',
        acquirerReference: 'ACQ457',
    },
    {
        id: 3,
        amount: '$200.00',
        transactionDate: '2023-01-17',
        cardType: 'Debit',
        paymentInformation: 'Disturbed',
        entryMode: 'Contactless',
        batchReference: 'BATCH003',
        authCode: 'AUTH125',
        acquirerReference: 'ACQ458',
    },
    // Add more dummy data as needed
];

export default transactionData;