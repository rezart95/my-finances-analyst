/**
 * @fileoverview Application constants and configuration values
 * @author My Finances Auditor Team
 * @version 1.0.0
 */

// Chart color palette for consistent styling across the application
export const CHART_COLORS = ['#6366F1', '#8B5CF6', '#06B6D4', '#F59E0B', '#EC4899'];

// Azure-specific color scheme for UI components
export const AZURE_COLORS = {
  primary: '#0078D4',
  primaryHover: '#005A9E',
  secondary: '#6366F1',
  background: '#eaf1fb',
  lightBackground: '#f6fafd',
  border: '#b3d6f6'
};

// Essential transaction categories for financial analysis
export const ESSENTIAL_CATEGORIES = [
  'Groceries', 'Fast Food', 'Restaurants', 'Transport', 'Rent',
  'Public Transport', 'Flights', 'Car Expenses', 'Medical Expenses',
  'Furniture & Decoration', 'Online Shopping', 'Drinks', 'Education',
  'Salary', 'Outdoor Activities', 'Utilities'
];

// Top merchants by transaction frequency (based on historical data)
export const TOP_FREQUENCY_MERCHANTS = [
  { merchant: 'BOLT', frequency: 191, category: 'Transport' },
  { merchant: 'BIEDRONKA', frequency: 92, category: 'Groceries' },
  { merchant: 'ZABKA', frequency: 59, category: 'Groceries' },
  { merchant: 'CARREFOUR', frequency: 43, category: 'Groceries' },
  { merchant: 'MCDONALDS', frequency: 41, category: 'Fast Food' }
];

// API configuration - dynamic URL for both local development and production
export const getApiBaseUrl = () => {
  // Always prefer environment variable if set
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  
  // Fallback for local development
  if (window.location.hostname === 'localhost') {
    return 'http://localhost:8000';
  }
  
  // Production fallback - should not be used if REACT_APP_API_URL is set
  console.warn('REACT_APP_API_URL not set! API calls may fail.');
  return '/api';
};

export const API_BASE_URL = getApiBaseUrl();

// Analysis configuration
export const ANALYSIS_CONFIG = {
  // Minimum transaction count for category analysis
  MIN_TRANSACTIONS_FOR_ANALYSIS: 3,
  // Top N items to display in merchant rankings
  TOP_MERCHANTS_LIMIT: 20,
  // Top N items to display in shop analysis
  TOP_SHOPS_LIMIT: 15,
  // Years to include in comparative analysis
  ANALYSIS_YEARS: [2020, 2021]
};
