import {
  generateSalesData,
  generateProductData,
  generateRegionData,
  generateCustomerData,
  generateScatterData,
} from '../utils/dataGenerator';

export const initialSalesData = generateSalesData(90);
export const initialProductData = generateProductData(15);
export const initialRegionData = generateRegionData();
export const initialCustomerData = generateCustomerData();
export const initialScatterData = generateScatterData(50);

export const regions = ['North', 'South', 'East', 'West'];
export const categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Home'];