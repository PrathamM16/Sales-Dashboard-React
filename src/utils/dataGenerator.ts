import type {
    SalesData,
    ProductData,
    RegionData,
    CustomerData,
    ScatterData,
    Region,
    Category,
} from '../types';

const regions: Region[] = ['North', 'South', 'East', 'West'];
const categories: Category[] = ['Electronics', 'Clothing', 'Food', 'Books', 'Home'];
const products = [
  'Laptop', 'Smartphone', 'Tablet', 'T-Shirt', 'Jeans', 
  'Sneakers', 'Pizza', 'Salad', 'Novel', 'Magazine', 
  'Lamp', 'Chair', 'Table', 'Headphones', 'Watch'
];

export const generateSalesData = (startYear: number = 2020, endYear: number = 2025): SalesData[] => {
  const data: SalesData[] = [];
  
  // Generate data for each year from startYear to endYear
  for (let year = startYear; year <= endYear; year++) {
    // Generate data for each month (0-11)
    for (let month = 0; month < 12; month++) {
      // Skip future months in the current year
      const now = new Date();
      if (year === endYear && month > now.getMonth()) {
        continue;
      }
      
      // Generate multiple data points per month for more granular data
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      
      // Generate data for each day of the month
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        
        regions.forEach(region => {
          categories.forEach(category => {
            // Add some trend: sales grow ~10% per year
            const yearMultiplier = 1 + ((year - startYear) * 0.1);
            // Add seasonal variation (higher in Dec, lower in Feb)
            const seasonalMultiplier = 1 + (Math.sin(month * Math.PI / 6) * 0.2);
            
            const baseSales = Math.floor(Math.random() * 10000) + 5000;
            const sales = Math.floor(baseSales * yearMultiplier * seasonalMultiplier);
            const profit = sales * (0.15 + Math.random() * 0.25);
            
            data.push({
              date,
              sales,
              region,
              category,
              profit,
            });
          });
        });
      }
    }
  }
  
  return data;
};

export const generateProductData = (count: number = 15): ProductData[] => {
  return products.slice(0, count).map(product => ({
    product,
    revenue: Math.floor(Math.random() * 50000) + 10000,
    category: categories[Math.floor(Math.random() * categories.length)],
  }));
};

export const generateRegionData = (): RegionData[] => {
  const data = regions.map(region => ({
    region,
    sales: Math.floor(Math.random() * 100000) + 50000,
    percentage: 0,
  }));
  
  const totalSales = data.reduce((sum, item) => sum + item.sales, 0);
  
  return data.map(item => ({
    ...item,
    percentage: (item.sales / totalSales) * 100,
  }));
};

export const generateCustomerData = (): CustomerData[] => {
  const ageGroups = ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'];
  
  return ageGroups.map(ageGroup => ({
    ageGroup,
    count: Math.floor(Math.random() * 5000) + 1000,
  }));
};

export const generateScatterData = (count: number = 50): ScatterData[] => {
  return Array.from({ length: count }, () => {
    const revenue = Math.floor(Math.random() * 100000) + 10000;
    const profitMargin = 0.1 + Math.random() * 0.3;
    
    return {
      revenue,
      profit: revenue * profitMargin,
      category: categories[Math.floor(Math.random() * categories.length)],
    };
  });
};

export const filterDataByDateRange = (
  data: SalesData[],
  startDate: Date,
  endDate: Date
): SalesData[] => {
  return data.filter(item => 
    item.date >= startDate && item.date <= endDate
  );
};

export const filterDataByRegions = (
  data: SalesData[],
  selectedRegions: string[]
): SalesData[] => {
  if (selectedRegions.length === 0) return data;
  return data.filter(item => selectedRegions.includes(item.region));
};

export const filterDataByCategories = (
  data: SalesData[],
  selectedCategories: string[]
): SalesData[] => {
  if (selectedCategories.length === 0) return data;
  return data.filter(item => selectedCategories.includes(item.category));
};