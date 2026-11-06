// Data processing utilities for dashboard analytics
export const ESSENTIAL_CATEGORIES = [
  'Groceries', 'Fast Food', 'Restaurants', 'Transport', 'Rent',
  'Public Transport', 'Flights', 'Car Expenses', 'Medical Expenses',
  'Furniture & Decoration', 'Online Shopping', 'Drinks', 'Education',
  'Salary', 'Outdoor Activities', 'Utilities'
];

export const COLORS = ['#0078D4', '#8B5CF6', '#06B6D4', '#F59E0B', '#EC4899'];

export function formatCurrency(amount) {
  return amount?.toFixed(2) || '0.00';
}

// Filter data by essential categories
export function filterEssentialCategories(data) {
  return data.filter(tx =>
    tx.category && ESSENTIAL_CATEGORIES.includes(tx.category) &&
    (tx.amount_spent || tx.amount_received)
  );
}

// Filter data by year
export function filterDataByYear(data, year) {
  return data.filter(tx => tx.transaction_date && tx.transaction_date.startsWith(year.toString()));
}

// Calculate overall spending trends (salary income excluded)
export function calculateOverallSpending(filteredData, data2020, data2021) {
  const totalSpent2020 = data2020.reduce((sum, tx) => {
    const amount = tx.category === 'Salary' ? 0 : (tx.amount_spent || 0); // spending only, salary excluded
    return sum + amount;
  }, 0);

  const totalSpent2021 = data2021.reduce((sum, tx) => {
    const amount = tx.category === 'Salary' ? 0 : (tx.amount_spent || 0); // spending only, salary excluded
    return sum + amount;
  }, 0);

  const spendingChange2021 = totalSpent2020 > 0 ? ((totalSpent2021 - totalSpent2020) / totalSpent2020) * 100 : 0;

  return {
    totalSpent2020,
    totalSpent2021,
    spendingChange2021
  };
}

// Calculate category analysis
export function calculateCategoryAnalysis(data2020, data2021) {
  const categoryAnalysis = {};

  // Initialize categories
  ESSENTIAL_CATEGORIES.forEach(cat => {
    categoryAnalysis[cat] = {
      spending2020: 0, spending2021: 0,
      count2020: 0, count2021: 0
    };
  });

  // Process 2020 data
  data2020.forEach(tx => {
    if (tx.category) {
      const amount = tx.category === 'Salary' ? (tx.amount_received || 0) : (tx.amount_spent || 0);
      if (amount > 0) {
        categoryAnalysis[tx.category].spending2020 += amount;
        categoryAnalysis[tx.category].count2020 += 1;
      }
    }
  });

  // Process 2021 data
  data2021.forEach(tx => {
    if (tx.category) {
      const amount = tx.category === 'Salary' ? (tx.amount_received || 0) : (tx.amount_spent || 0);
      if (amount > 0) {
        categoryAnalysis[tx.category].spending2021 += amount;
        categoryAnalysis[tx.category].count2021 += 1;
      }
    }
  });

  return categoryAnalysis;
}

// Calculate category price changes
export function calculateCategoryPriceChanges(categoryAnalysis) {
  return Object.entries(categoryAnalysis)
    .map(([category, data]) => {
      const avg2020 = data.count2020 > 0 ? data.spending2020 / data.count2020 : 0;
      const avg2021 = data.count2021 > 0 ? data.spending2021 / data.count2021 : 0;

      const change2020to2021 = avg2020 > 0 ? ((avg2021 - avg2020) / avg2020) * 100 : 0;

      return {
        category,
        avg2020: Math.round(avg2020 * 100) / 100,
        avg2021: Math.round(avg2021 * 100) / 100,
        change2020to2021: Math.round(change2020to2021 * 100) / 100,
        total2020: Math.round(data.spending2020 * 100) / 100,
        total2021: Math.round(data.spending2021 * 100) / 100,
        transactions2020: data.count2020,
        transactions2021: data.count2021
      };
    })
    .filter(item => item.transactions2020 >= 3 || item.transactions2021 >= 3)
    .sort((a, b) => Math.abs(b.change2020to2021) - Math.abs(a.change2020to2021));
}

// Calculate monthly spending trends
export function calculateMonthlyTrends(data2020, data2021) {
  const monthlySpending = {};

  // Initialize all months for 2020-2021
  for (let year of [2020, 2021]) {
    for (let month = 1; month <= 12; month++) {
      const monthKey = `${year}-${month.toString().padStart(2, '0')}`;
      monthlySpending[monthKey] = 0;
    }
  }

  // Aggregate spending by month (EXCLUDING salary income)
  [...data2020, ...data2021].forEach(tx => {
    if (tx.transaction_date) {
      const monthKey = tx.transaction_date.substring(0, 7); // YYYY-MM
      // Only include actual spending, exclude salary income
      const amount = tx.category === 'Salary' ? 0 : (tx.amount_spent || 0);
      if (monthlySpending.hasOwnProperty(monthKey) && amount > 0) {
        monthlySpending[monthKey] += amount;
      }
    }
  });

  return Object.entries(monthlySpending)
    .map(([month, amount]) => ({
      month: month.substring(5) + '/' + month.substring(0, 4), // MM/YYYY format
      year: month.substring(0, 4),
      amount: Math.round(amount * 100) / 100,
      fullDate: month
    }))
    .sort((a, b) => a.fullDate.localeCompare(b.fullDate));
}

// Clean and group merchant names
export function cleanMerchantName(description) {
  if (!description) return 'Unknown';

  let cleaned = description.toUpperCase();

  // Group similar merchants
  if (cleaned.includes('BIEDRONKA')) return 'Biedronka';
  if (cleaned.includes('CARREFOUR')) return 'Carrefour';
  if (cleaned.includes('LIDL')) return 'Lidl';
  if (cleaned.includes('ZABKA')) return 'Żabka';
  if (cleaned.includes('MCDONALDS') || cleaned.includes('MC DONALDS')) return 'McDonald\'s';
  if (cleaned.includes('KFC')) return 'KFC';
  if (cleaned.includes('SAPKO')) return 'Sapko Kebab';
  if (cleaned.includes('BOLT')) return 'Bolt';
  if (cleaned.includes('WIZZ AIR') || cleaned.includes('WIZZAIR')) return 'Wizz Air';
  if (cleaned.includes('RYANAIR')) return 'Ryanair';
  if (cleaned.includes('SHELL')) return 'Shell';
  if (cleaned.includes('MPSA') || cleaned.includes('AUT BILET') || cleaned.includes('BILETOMAT')) return 'Public Transport';

  // Return first 15 characters for other merchants
  return cleaned.substring(0, 15);
}

// Calculate merchant analysis
export function calculateMerchantAnalysis(data2020, data2021) {
  const merchantAnalysis = {};

  // Process all transactions for merchant analysis
  [...data2020, ...data2021].forEach(tx => {
    if (tx.description) {
      const amount = tx.category === 'Salary' ? (tx.amount_received || 0) : (tx.amount_spent || 0);
      if (amount > 0) {
        const merchant = cleanMerchantName(tx.description);
        const year = tx.transaction_date.startsWith('2020') ? '2020' : '2021';

        if (!merchantAnalysis[merchant]) {
          merchantAnalysis[merchant] = {
            spending2020: 0, spending2021: 0,
            count2020: 0, count2021: 0,
            category: tx.category
          };
        }

        if (year === '2020') {
          merchantAnalysis[merchant].spending2020 += amount;
          merchantAnalysis[merchant].count2020 += 1;
        } else {
          merchantAnalysis[merchant].spending2021 += amount;
          merchantAnalysis[merchant].count2021 += 1;
        }
      }
    }
  });

  return merchantAnalysis;
}

// Calculate merchant price comparison
export function calculateMerchantPriceComparison(merchantAnalysis) {
  return Object.entries(merchantAnalysis)
    .map(([merchant, data]) => {
      const avg2020 = data.count2020 > 0 ? data.spending2020 / data.count2020 : 0;
      const avg2021 = data.count2021 > 0 ? data.spending2021 / data.count2021 : 0;

      const change2020to2021 = avg2020 > 0 ? ((avg2021 - avg2020) / avg2020) * 100 : 0;

      return {
        merchant,
        avg2020: Math.round(avg2020 * 100) / 100,
        avg2021: Math.round(avg2021 * 100) / 100,
        change2020to2021: Math.round(change2020to2021 * 100) / 100,
        category: data.category,
        totalTransactions: data.count2020 + data.count2021
      };
    })
    .filter(item => item.totalTransactions >= 5 && (item.avg2020 > 0 || item.avg2021 > 0))
    .sort((a, b) => Math.abs(b.change2020to2021) - Math.abs(a.change2020to2021))
    .slice(0, 20);
}

// Calculate category share data for pie chart
export function calculateCategoryShareData(categoryAnalysis) {
  return Object.entries(categoryAnalysis)
    .map(([category, data]) => ({
      category,
      spending2020: Math.round(data.spending2020 * 100) / 100,
      spending2021: Math.round(data.spending2021 * 100) / 100
    }))
    .filter(item => item.spending2020 > 0 || item.spending2021 > 0)
    .sort((a, b) => b.spending2021 - a.spending2021);
}

// Calculate essential categories impact
export function calculateEssentialCategoriesImpact(categoryPriceChanges) {
  return categoryPriceChanges
    .filter(item => ['Groceries', 'Transport', 'Restaurants', 'Medical Expenses', 'Fast Food'].includes(item.category))
    .map(item => ({
      category: item.category,
      change2020to2021: item.change2020to2021,
      impact: item.change2020to2021 > 0 ? 'Price Increase' : 'Price Decrease'
    }));
}

// Calculate transaction volume changes
export function calculateVolumeChanges(categoryAnalysis) {
  return Object.entries(categoryAnalysis)
    .map(([category, data]) => {
      const volumeChange2020to2021 = data.count2020 > 0 ? ((data.count2021 - data.count2020) / data.count2020) * 100 : 0;

      return {
        category,
        count2020: data.count2020,
        count2021: data.count2021,
        volumeChange2020to2021: Math.round(volumeChange2020to2021 * 100) / 100
      };
    })
    .filter(item => item.count2020 >= 3 || item.count2021 >= 3)
    .sort((a, b) => Math.abs(b.volumeChange2020to2021) - Math.abs(a.volumeChange2020to2021));
}

// Calculate transport analysis
export function calculateTransportAnalysis(merchantAnalysis) {
  return Object.entries(merchantAnalysis)
    .filter(([merchant, data]) => data.category === 'Transport' || data.category === 'Public Transport')
    .map(([merchant, data]) => ({
      transport: merchant,
      spending2020: Math.round(data.spending2020 * 100) / 100,
      spending2021: Math.round(data.spending2021 * 100) / 100,
      transactions2020: data.count2020,
      transactions2021: data.count2021,
      avg2020: data.count2020 > 0 ? Math.round((data.spending2020 / data.count2020) * 100) / 100 : 0,
      avg2021: data.count2021 > 0 ? Math.round((data.spending2021 / data.count2021) * 100) / 100 : 0
    }))
    .filter(item => item.spending2020 > 0 || item.spending2021 > 0)
    .sort((a, b) => (b.spending2020 + b.spending2021) - (a.spending2020 + a.spending2021));
}

// Get top frequency merchants (hardcoded from original data)
export function getTopFrequencyMerchants() {
  return [
    { merchant: 'BOLT', frequency: 191, category: 'Transport' },
    { merchant: 'BIEDRONKA', frequency: 92, category: 'Groceries' },
    { merchant: 'ZABKA', frequency: 59, category: 'Groceries' },
    { merchant: 'CARREFOUR', frequency: 43, category: 'Groceries' },
    { merchant: 'MCDONALDS', frequency: 41, category: 'Fast Food' }
  ];
}

// Calculate pandemic purchases data
export function calculatePandemicPurchases(categoryAnalysis) {
  return Object.entries(categoryAnalysis)
    .filter(([category, data]) => ['Medical Expenses', 'Furniture & Decoration', 'Online Shopping'].includes(category))
    .map(([category, data]) => ({
      category,
      spending2020: Math.round(data.spending2020 * 100) / 100,
      spending2021: Math.round(data.spending2021 * 100) / 100,
      transactions2020: data.count2020,
      transactions2021: data.count2021,
      change2020to2021: data.count2020 > 0 ? ((data.spending2021 - data.spending2020) / data.spending2020 * 100) : 0
    }))
    .filter(item => item.spending2020 > 0 || item.spending2021 > 0);
}

// Calculate high-frequency consumption data
export function calculateHighFrequencyConsumption(categoryAnalysis) {
  return Object.entries(categoryAnalysis)
    .filter(([category, data]) => ['Fast Food', 'Restaurants', 'Drinks', 'Groceries'].includes(category))
    .map(([category, data]) => ({
      category,
      spending2020: Math.round(data.spending2020 * 100) / 100,
      spending2021: Math.round(data.spending2021 * 100) / 100,
      transactions2020: data.count2020,
      transactions2021: data.count2021,
      avg2020: data.count2020 > 0 ? Math.round((data.spending2020 / data.count2020) * 100) / 100 : 0,
      avg2021: data.count2021 > 0 ? Math.round((data.spending2021 / data.count2021) * 100) / 100 : 0
    }))
    .filter(item => item.spending2020 > 0 || item.spending2021 > 0);
}

// Calculate grocery/fast food shop analysis
export function calculateShopAnalysis(merchantAnalysis) {
  return Object.entries(merchantAnalysis)
    .filter(([merchant, data]) => {
      const groceryMerchants = ['Biedronka', 'Carrefour', 'Lidl', 'Żabka'];
      return groceryMerchants.includes(merchant) && data.category === 'Groceries';
    })
    .map(([merchant, data]) => ({
      shop: merchant,
      category: data.category,
      spending2020: Math.round(data.spending2020 * 100) / 100,
      spending2021: Math.round(data.spending2021 * 100) / 100,
      transactions2020: data.count2020,
      transactions2021: data.count2021,
      avg2020: data.count2020 > 0 ? Math.round((data.spending2020 / data.count2020) * 100) / 100 : 0,
      avg2021: data.count2021 > 0 ? Math.round((data.spending2021 / data.count2021) * 100) / 100 : 0
    }))
    .filter(item => item.spending2020 > 0 || item.spending2021 > 0)
    .sort((a, b) => (b.spending2020 + b.spending2021) - (a.spending2020 + a.spending2021))
    .slice(0, 15);
}

// Calculate salary vs rent analysis
export function calculateSalaryVsRentAnalysis(categoryAnalysis) {
  return {
    salary2020: categoryAnalysis['Salary']?.spending2020 || 0,
    salary2021: categoryAnalysis['Salary']?.spending2021 || 0,
    rent2020: categoryAnalysis['Rent']?.spending2020 || 0,
    rent2021: categoryAnalysis['Rent']?.spending2021 || 0,
    rentPercentage2020: categoryAnalysis['Salary']?.spending2020 > 0 ? (categoryAnalysis['Rent']?.spending2020 || 0) / categoryAnalysis['Salary']?.spending2020 * 100 : 0,
    rentPercentage2021: categoryAnalysis['Salary']?.spending2021 > 0 ? (categoryAnalysis['Rent']?.spending2021 || 0) / categoryAnalysis['Salary']?.spending2021 * 100 : 0
  };
}

// Main processing function that orchestrates all data analysis
export function processDashboardData(data) {
  // Filter essential categories
  const filteredData = filterEssentialCategories(data);

  // Filter data by years
  const data2020 = filterDataByYear(filteredData, 2020);
  const data2021 = filterDataByYear(filteredData, 2021);

  // Get raw data by years for transaction counts
  const rawData2020 = filterDataByYear(data, 2020);
  const rawData2021 = filterDataByYear(data, 2021);

  // Calculate all analytics
  const overallSpending = calculateOverallSpending(filteredData, data2020, data2021);
  const categoryAnalysis = calculateCategoryAnalysis(data2020, data2021);
  const categoryPriceChanges = calculateCategoryPriceChanges(categoryAnalysis);
  const monthlyTrendData = calculateMonthlyTrends(data2020, data2021);
  const merchantAnalysis = calculateMerchantAnalysis(data2020, data2021);
  const merchantPriceComparison = calculateMerchantPriceComparison(merchantAnalysis);
  const essentialCategoriesData = calculateEssentialCategoriesImpact(categoryPriceChanges);
  const volumeChangeData = calculateVolumeChanges(categoryAnalysis);
  const pandemicPurchasesData = calculatePandemicPurchases(categoryAnalysis);
  const highFrequencyConsumptionData = calculateHighFrequencyConsumption(categoryAnalysis);
  const shopAnalysis = calculateShopAnalysis(merchantAnalysis);
  const salaryVsRentAnalysis = calculateSalaryVsRentAnalysis(categoryAnalysis);
  const topFrequencyMerchants = getTopFrequencyMerchants();

  return {
    // Overall data
    data2020,
    data2021,
    rawData2020,
    rawData2021,
    filteredData,

    // Analytics results
    overallSpending,
    categoryAnalysis,
    categoryPriceChanges,
    monthlyTrendData,
    merchantAnalysis,
    merchantPriceComparison,
    essentialCategoriesData,
    volumeChangeData,
    pandemicPurchasesData,
    highFrequencyConsumptionData,
    shopAnalysis,
    salaryVsRentAnalysis,
    topFrequencyMerchants,

    // Calculated values for easy access
    totalSpent2020: overallSpending.totalSpent2020,
    totalSpent2021: overallSpending.totalSpent2021,
    spendingChange2021: overallSpending.spendingChange2021
  };
}
