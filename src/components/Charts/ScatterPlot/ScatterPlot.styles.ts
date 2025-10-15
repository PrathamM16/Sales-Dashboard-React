import styled from 'styled-components';
import { theme } from '../../../styles/theme';

export const ChartContainer = styled.div`
  background: ${theme.colors.surface};
  padding: ${theme.spacing.lg};
  border-radius: ${theme.borderRadius.lg};
  box-shadow: ${theme.shadows.md};
  height: 100%;
  display: flex;
  flex-direction: column;
`;

export const ChartTitle = styled.h3`
  color: ${theme.colors.text};
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin-bottom: ${theme.spacing.md};
  font-family: ${theme.typography.fontFamily};
`;

export const ChartWrapper = styled.div`
  flex: 1;
  min-height: 0;
  
  svg {
    width: 100%;
    height: 100%;
    
    text {
      font-family: ${theme.typography.fontFamily};
      font-size: ${theme.typography.fontSize.xs};
      fill: ${theme.colors.textSecondary};
    }
    
    .axis line,
    .axis path {
      stroke: ${theme.colors.border};
    }

    .dot {
      cursor: pointer;
      stroke: rgba(255, 255, 255, 0.3);
      stroke-width: 1;
    }
  }
`;