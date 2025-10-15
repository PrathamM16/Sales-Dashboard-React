import React from 'react';
import type { FilterState } from '../../types';
import { regions, categories } from '../../data/mockData';
import {
  ControlsContainer,
  ControlsTitle,
  ControlsGrid,
  ControlGroup,
  Label,
  Input,
  CheckboxGroup,
  CheckboxLabel,
  Button,
} from './FilterControls.styles';

interface FilterControlsProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

const FilterControls: React.FC<FilterControlsProps> = ({ filters, onFilterChange }) => {
  const handleDateChange = (type: 'start' | 'end', value: string) => {
    const newFilters = {
      ...filters,
      dateRange: {
        ...filters.dateRange,
        [type]: new Date(value),
      },
    };
    onFilterChange(newFilters);
  };

  const handleRegionToggle = (region: string) => {
    const newRegions = filters.selectedRegions.includes(region)
      ? filters.selectedRegions.filter(r => r !== region)
      : [...filters.selectedRegions, region];
    
    onFilterChange({
      ...filters,
      selectedRegions: newRegions,
    });
  };

  const handleCategoryToggle = (category: string) => {
    const newCategories = filters.selectedCategories.includes(category)
      ? filters.selectedCategories.filter(c => c !== category)
      : [...filters.selectedCategories, category];
    
    onFilterChange({
      ...filters,
      selectedCategories: newCategories,
    });
  };

  const handleReset = () => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    onFilterChange({
      dateRange: { start: startDate, end: endDate },
      selectedRegions: [],
      selectedCategories: [],
    });
  };

  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  return (
    <ControlsContainer>
      <ControlsTitle>Dashboard Filters</ControlsTitle>
      <ControlsGrid>
        <ControlGroup>
          <Label>Start Date</Label>
          <Input
            type="date"
            value={formatDate(filters.dateRange.start)}
            onChange={(e) => handleDateChange('start', e.target.value)}
          />
        </ControlGroup>

        <ControlGroup>
          <Label>End Date</Label>
          <Input
            type="date"
            value={formatDate(filters.dateRange.end)}
            onChange={(e) => handleDateChange('end', e.target.value)}
          />
        </ControlGroup>

        <ControlGroup>
          <Label>Regions</Label>
          <CheckboxGroup>
            {regions.map(region => (
              <CheckboxLabel key={region}>
                <input
                  type="checkbox"
                  checked={filters.selectedRegions.includes(region)}
                  onChange={() => handleRegionToggle(region)}
                />
                {region}
              </CheckboxLabel>
            ))}
          </CheckboxGroup>
        </ControlGroup>

        <ControlGroup>
          <Label>Categories</Label>
          <CheckboxGroup>
            {categories.map(category => (
              <CheckboxLabel key={category}>
                <input
                  type="checkbox"
                  checked={filters.selectedCategories.includes(category)}
                  onChange={() => handleCategoryToggle(category)}
                />
                {category}
              </CheckboxLabel>
            ))}
          </CheckboxGroup>
        </ControlGroup>
      </ControlsGrid>

      <div style={{ marginTop: '1.5rem' }}>
        <Button onClick={handleReset}>Reset Filters</Button>
      </div>
    </ControlsContainer>
  );
};

export default FilterControls;