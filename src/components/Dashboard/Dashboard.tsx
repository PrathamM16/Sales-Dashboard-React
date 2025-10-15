import React, { useState, useMemo } from 'react';
import type { FilterState, ProductData, RegionData, ScatterData } from '../../types';
import {
  initialSalesData,
  initialCustomerData,
} from '../../data/mockData';
import {
  filterDataByDateRange,
  filterDataByRegions,
  filterDataByCategories,
} from '../../utils/dataGenerator';
import FilterControls from '../Controls/FilterControls';
import BarChart from '../Charts/BarChart/BarChart';
import LineChart from '../Charts/LineChart/LineChart';
import PieChart from '../Charts/PieChart/PieChart';
import AreaChart from '../Charts/AreaChart/AreaChart';
import ScatterPlot from '../Charts/ScatterPlot/ScatterPlot';
import DonutChart from '../Charts/DonutChart/DonutChart';
import {
  DashboardContainer,
  Header,
  Title,
  Subtitle,
  ChartsGrid,
  ChartCell,
  StatsContainer,
  StatCard,
  StatLabel,
  StatValue,
  StatChange,
} from './Dashboard.styles';

const Dashboard: React.FC = () => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);

  const [filters, setFilters] = useState<FilterState>({
    dateRange: { start: startDate, end: endDate },
    selectedRegions: [],
    selectedCategories: [],
  });

  // Filter sales data based on current filters
  const filteredSalesData = useMemo(() => {
    let filtered = initialSalesData;
    
    filtered = filterDataByDateRange(filtered, filters.dateRange.start, filters.dateRange.end);
    filtered = filterDataByRegions(filtered, filters.selectedRegions);
    filtered = filterDataByCategories(filtered, filters.selectedCategories);
    
    return filtered;
  }, [filters]);

  // Generate filtered product data
  const filteredProductData = useMemo<ProductData[]>(() => {
    const productMap = new Map<string, number>();
    
    filteredSalesData.forEach(sale => {
      const key = sale.category;
      productMap.set(key, (productMap.get(key) || 0) + sale.sales);
    });

    return Array.from(productMap.entries()).map(([product, revenue]) => ({
      product,
      revenue,
      category: product,
    }));
  }, [filteredSalesData]);

  // Generate filtered region data
  const filteredRegionData = useMemo<RegionData[]>(() => {
    const regionMap = new Map<string, number>();
    
    filteredSalesData.forEach(sale => {
      regionMap.set(sale.region, (regionMap.get(sale.region) || 0) + sale.sales);
    });

    const data = Array.from(regionMap.entries()).map(([region, sales]) => ({
      region,
      sales,
      percentage: 0,
    }));

    const totalSales = data.reduce((sum, item) => sum + item.sales, 0);
    
    return data.map(item => ({
      ...item,
      percentage: totalSales > 0 ? (item.sales / totalSales) * 100 : 0,
    }));
  }, [filteredSalesData]);

  // Generate scatter data from filtered sales
  const filteredScatterData = useMemo<ScatterData[]>(() => {
    return filteredSalesData.slice(0, 50).map(sale => ({
      revenue: sale.sales,
      profit: sale.profit,
      category: sale.category,
    }));
  }, [filteredSalesData]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalRevenue = filteredSalesData.reduce((sum, d) => sum + d.sales, 0);
    const totalProfit = filteredSalesData.reduce((sum, d) => sum + d.profit, 0);
    const avgOrderValue = filteredSalesData.length > 0 ? totalRevenue / filteredSalesData.length : 0;
    const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

    return {
      totalRevenue,
      totalProfit,
      avgOrderValue,
      profitMargin,
    };
  }, [filteredSalesData]);

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  return (
    <DashboardContainer>
      <Header>
        <Title>Sales Analytics Dashboard</Title>
        <Subtitle>Real-time insights into your e-commerce performance</Subtitle>
      </Header>

      <FilterControls filters={filters} onFilterChange={handleFilterChange} />

      <StatsContainer>
        <StatCard>
          <StatLabel>Total Revenue</StatLabel>
          <StatValue>${(stats.totalRevenue / 1000000).toFixed(2)}M</StatValue>
          <StatChange positive>↑ 12.5% from last period</StatChange>
        </StatCard>
        <StatCard>
          <StatLabel>Total Profit</StatLabel>
          <StatValue>${(stats.totalProfit / 1000000).toFixed(2)}M</StatValue>
          <StatChange positive>↑ 8.3% from last period</StatChange>
        </StatCard>
        <StatCard>
          <StatLabel>Avg Order Value</StatLabel>
          <StatValue>${stats.avgOrderValue.toFixed(2)}</StatValue>
          <StatChange>↓ 2.1% from last period</StatChange>
        </StatCard>
        <StatCard>
          <StatLabel>Profit Margin</StatLabel>
          <StatValue>{stats.profitMargin.toFixed(1)}%</StatValue>
          <StatChange positive>↑ 1.8% from last period</StatChange>
        </StatCard>
      </StatsContainer>

      <ChartsGrid>
        <ChartCell className="large">
          <LineChart data={filteredSalesData} />
        </ChartCell>
        
        <ChartCell>
          <BarChart data={filteredProductData} title="Revenue by Category" />
        </ChartCell>
        
        <ChartCell>
          <PieChart data={filteredRegionData} />
        </ChartCell>
        
        <ChartCell className="large">
          <AreaChart data={filteredSalesData} />
        </ChartCell>
        
        <ChartCell>
          <ScatterPlot data={filteredScatterData} />
        </ChartCell>
        
        <ChartCell>
          <DonutChart data={initialCustomerData} />
        </ChartCell>
      </ChartsGrid>
    </DashboardContainer>
  );
};

export default Dashboard;