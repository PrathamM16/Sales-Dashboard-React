export interface SalesData {
  date: Date;
  sales: number;
  region: string;
  category: string;
  profit: number;
}

export interface ProductData {
  product: string;
  revenue: number;
  category: string;
}

export interface RegionData {
  region: string;
  sales: number;
  percentage: number;
}

export interface CustomerData {
  ageGroup: string;
  count: number;
}

export interface ScatterData {
  revenue: number;
  profit: number;
  category: string;
}

export interface TimeSeriesData {
  date: Date;
  value: number;
}

export interface FilterState {
  dateRange: {
    start: Date;
    end: Date;
  };
  selectedRegions: string[];
  selectedCategories: string[];
}

export type Region = 'North' | 'South' | 'East' | 'West';
export type Category = 'Electronics' | 'Clothing' | 'Food' | 'Books' | 'Home';