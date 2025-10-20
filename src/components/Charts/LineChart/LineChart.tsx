import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

// Mock theme for standalone component
const theme = {
  colors: {
    surface: '#1e293b',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    border: '#334155',
  },
  spacing: {
    lg: '24px',
    md: '16px',
  },
  borderRadius: {
    lg: '12px',
  },
  shadows: {
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  },
  typography: {
    fontSize: {
      lg: '18px',
      xs: '12px',
    },
    fontWeight: {
      semibold: 600,
    },
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
};

interface SalesData {
  date: Date;
  sales: number;
}

interface LineChartProps {
  data: SalesData[];
  title?: string;
}

const LineChart: React.FC<LineChartProps> = ({ data, title = 'Sales Trend Over Time' }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || data.length === 0) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const margin = { top: 40, right: 30, bottom: 60, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const now = new Date();
    const currentYear = now.getFullYear();
    const previousYear = currentYear - 1;
    const currentMonth = now.getMonth(); // 0-11

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Line data starts from September of last year (index 0, no label shown)
    // Display labels from October of last year (index 1) to September of current year
    const months: { month: string; monthIndex: number; year: number; displayMonth: string; isVisible: boolean }[] = [];

    // Start from September of previous year (index 0, line point but no label)
    for (let i = 0; i < 13; i++) {
      let monthIdx = (8 + i) % 12; // September = 8, index 0 = Sep, 1 = Oct, 2 = Nov...
      let year = previousYear;
      
      // Determine year: Sep-Dec previous year, Jan onwards current year
      if (i >= 4) { // Starting from Jan (index 4: Sep=0, Oct=1, Nov=2, Dec=3, Jan=4)
        year = currentYear;
      }
      
      // Show labels from October (index 1) up to previous month of current year
      const isPastMonth = year < currentYear || (year === currentYear && monthIdx < currentMonth);
      
      months.push({
        month: `${monthNames[monthIdx]} ${year}`,
        monthIndex: i,
        year: year,
        displayMonth: monthNames[monthIdx],
        isVisible: i >= 1 && isPastMonth // Show from Oct (index 1), hide Sep (index 0)
      });
    }

    const aggregateByMonth = (yearData: SalesData[]) => {
      const monthlyData = new Map<number, number>();
      yearData.forEach(d => {
        const month = d.date.getMonth();
        const currentSum = monthlyData.get(month) || 0;
        monthlyData.set(month, currentSum + d.sales);
      });
      return monthlyData;
    };

    const currentYearData = data.filter(d => d.date.getFullYear() === currentYear);
    const previousYearData = data.filter(d => d.date.getFullYear() === previousYear);

    const currentYearMonthly = aggregateByMonth(currentYearData);
    const previousYearMonthly = aggregateByMonth(previousYearData);

    const chartData = months.map(m => {
      const monthIdx = (8 + m.monthIndex) % 12; // Adjust to match September start (8)
      return {
        ...m,
        currentYearValue: currentYearMonthly.get(monthIdx) || 0,
        previousYearValue: previousYearMonthly.get(monthIdx) || 0,
      };
    });

    // X Scale: 0 to 12 (September at 0, October at 1, etc.)
    const xScale = d3.scaleLinear()
      .domain([0, 12])
      .range([0, innerWidth]);

    const allValues = [
      ...chartData.map(d => d.currentYearValue),
      ...chartData.map(d => d.previousYearValue)
    ];
    const maxValue = d3.max(allValues) || 100;
    
    // Y-axis: 9 values in arithmetic sequence with clean numbers
    // Round up to create nice intervals divisible by 8
    const tickCount = 9;
    // Calculate what the interval would be
    const roughInterval = maxValue / (tickCount - 1);
    // Round interval to nearest 100, 500, 1000, or 5000 for clean numbers
    let cleanInterval;
    if (roughInterval < 100) {
      cleanInterval = Math.ceil(roughInterval / 10) * 10;
    } else if (roughInterval < 1000) {
      cleanInterval = Math.ceil(roughInterval / 100) * 100;
    } else if (roughInterval < 5000) {
      cleanInterval = Math.ceil(roughInterval / 500) * 500;
    } else {
      cleanInterval = Math.ceil(roughInterval / 1000) * 1000;
    }
    
    // Calculate yMax based on clean interval
    const yMax = cleanInterval * (tickCount - 1);
    // Generate 9 values with equal spacing
    const yTickValues = Array.from({ length: tickCount }, (_, i) => i * cleanInterval);

    const yScale = d3.scaleLinear()
      .domain([0, yMax])
      .range([innerHeight, 0]);

    // Grid lines (Y axis - horizontal)
    yTickValues.forEach(value => {
      const yPos = yScale(value);
      g.append('line')
        .attr('x1', 0).attr('x2', innerWidth)
        .attr('y1', yPos).attr('y2', yPos)
        .attr('stroke', '#e5e7eb')
        .attr('stroke-width', 1);
    });

    // Grid lines (X axis - vertical)
    chartData.forEach((d, i) => {
      if (d.isVisible) {
        const xPos = xScale(d.monthIndex);
        g.append('line')
          .attr('x1', xPos).attr('x2', xPos)
          .attr('y1', 0).attr('y2', innerHeight)
          .attr('stroke', '#e5e7eb')
          .attr('stroke-width', 1);
      }
    });

    // Y Axis labels (9 values)
    const yAxis = g.append('g');
    yTickValues.forEach(value => {
      const yPos = yScale(value);
      yAxis.append('text')
        .attr('x', -10).attr('y', yPos)
        .attr('text-anchor', 'end')
        .attr('dominant-baseline', 'middle')
        .attr('fill', theme.colors.textSecondary)
        .attr('font-size', '11px')
        .text(value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value);
    });

    // X Axis labels (only visible months from Oct to previous month)
    const xAxis = g.append('g').attr('transform', `translate(0,${innerHeight})`);
    chartData.forEach((d, i) => {
      if (d.isVisible) {
        const xPos = xScale(d.monthIndex);
        xAxis.append('text')
          .attr('x', xPos).attr('y', 20)
          .attr('text-anchor', 'middle')
          .attr('fill', theme.colors.textSecondary)
          .attr('font-size', '11px')
          .text(d.displayMonth);
      }
    });

    // Lines (start from September index 0)
    const lineGenerator = d3.line<typeof chartData[0]>()
      .x(d => xScale(d.monthIndex))
      .y(d => yScale(d.currentYearValue));

    const lineGeneratorPrev = d3.line<typeof chartData[0]>()
      .x(d => xScale(d.monthIndex))
      .y(d => yScale(d.previousYearValue));

    const prevYearPath = g.append('path')
      .datum(chartData)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2)
      .attr('opacity', 0.8)
      .attr('d', lineGeneratorPrev);

    const currYearPath = g.append('path')
      .datum(chartData)
      .attr('fill', 'none')
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 2)
      .attr('d', lineGenerator);

    // Animate lines
    [prevYearPath, currYearPath].forEach(path => {
      const totalLength = path.node()?.getTotalLength() || 0;
      path.attr('stroke-dasharray', `${totalLength} ${totalLength}`)
        .attr('stroke-dashoffset', totalLength)
        .transition().duration(1500)
        .attr('stroke-dashoffset', 0);
    });

    // Tooltip with pointer
    const tooltipGroup = svg.append('g')
      .style('display', 'none')
      .style('pointer-events', 'none');

    const tooltipBg = tooltipGroup.append('path')
      .attr('fill', 'rgba(30,41,59,0.95)')
      .attr('stroke', '#334155')
      .attr('stroke-width', 1);

    const tooltipContent = tooltipGroup.append('g');

    const focusCircleCurrent = g.append('circle')
      .attr('r', 5).attr('fill', '#3b82f6')
      .attr('stroke', '#fff').attr('stroke-width', 2)
      .style('display', 'none');
    
    const focusCirclePrevious = g.append('circle')
      .attr('r', 5).attr('fill', '#10b981')
      .attr('stroke', '#fff').attr('stroke-width', 2)
      .style('display', 'none');
    
    const verticalLine = g.append('line')
      .attr('y1', 0).attr('y2', innerHeight)
      .attr('stroke', '#64748b').attr('stroke-width', 1)
      .attr('stroke-dasharray', '4,4')
      .style('display', 'none');

    const bisect = d3.bisector((d: typeof chartData[0]) => d.monthIndex).left;

    g.append('rect')
      .attr('width', innerWidth).attr('height', innerHeight)
      .attr('fill', 'none').attr('pointer-events', 'all')
      .on('mousemove', function (event) {
        const [xPos] = d3.pointer(event);
        const xValue = xScale.invert(xPos);
        const index = bisect(chartData, xValue);
        const d = chartData[index];

        if (d && d.monthIndex >= 1) { // Only show tooltip from October onwards (index 1+)
          tooltipGroup.style('display', null);
          focusCircleCurrent.style('display', null);
          focusCirclePrevious.style('display', null);
          verticalLine.style('display', null);

          const tooltipX = xScale(d.monthIndex);
          const currentY = yScale(d.currentYearValue);
          const previousY = yScale(d.previousYearValue);

          focusCircleCurrent.attr('cx', tooltipX).attr('cy', currentY);
          focusCirclePrevious.attr('cx', tooltipX).attr('cy', previousY);
          verticalLine.attr('x1', tooltipX).attr('x2', tooltipX);

          // Build tooltip content
          tooltipContent.selectAll('*').remove();

          const lines = [
            { text: `${title.replace(' Over Time', '')}`, y: 0, color: '#f1f5f9', size: 13, weight: 600, x: 10 },
            { text: d.displayMonth, y: 18, color: '#94a3b8', size: 12, x: 10 },
            { text: '●', y: 38, color: '#3b82f6', size: 14, x: 10 },
            { text: 'Current year', y: 38, color: '#f1f5f9', size: 11, x: 22 },
            { text: `${d.currentYearValue.toFixed(2)} lb`, y: 38, color: '#f1f5f9', size: 11, x: 110, anchor: 'start' },
            { text: '●', y: 55, color: '#10b981', size: 14, x: 10 },
            { text: 'Previous year', y: 55, color: '#f1f5f9', size: 11, x: 22 },
            { text: `${d.previousYearValue.toFixed(2)} lb`, y: 55, color: '#f1f5f9', size: 11, x: 110, anchor: 'start' }
          ];

          lines.forEach(line => {
            tooltipContent.append('text')
              .attr('x', line.x)
              .attr('y', line.y)
              .attr('fill', line.color)
              .attr('font-size', `${line.size}px`)
              .attr('font-weight', line.weight || 'normal')
              .attr('text-anchor', line.anchor || 'start')
              .text(line.text);
          });

          // Calculate tooltip dimensions
          const bbox = tooltipContent.node()?.getBBox();
          if (bbox) {
            const padding = 12;
            const tooltipWidth = bbox.width + padding * 2;
            const tooltipHeight = bbox.height + padding * 2;
            const pointerSize = 8;

            // Determine if tooltip should be on left or right
            const isLeftSide = xPos < innerWidth / 2;
            const tooltipPosX = margin.left + tooltipX + (isLeftSide ? 15 : -tooltipWidth - 15);
            const tooltipPosY = margin.top + Math.min(currentY, previousY) - tooltipHeight / 2;

            // Create path with pointer triangle
            const pointerY = tooltipHeight / 2;
            let pathData: string;

            if (isLeftSide) {
              pathData = `
                M ${pointerSize},0 
                L ${tooltipWidth},0 
                L ${tooltipWidth},${tooltipHeight} 
                L ${pointerSize},${tooltipHeight} 
                L ${pointerSize},${pointerY + pointerSize} 
                L 0,${pointerY} 
                L ${pointerSize},${pointerY - pointerSize} 
                Z
              `;
            } else {
              pathData = `
                M 0,0 
                L ${tooltipWidth - pointerSize},0 
                L ${tooltipWidth - pointerSize},${pointerY - pointerSize} 
                L ${tooltipWidth},${pointerY} 
                L ${tooltipWidth - pointerSize},${pointerY + pointerSize} 
                L ${tooltipWidth - pointerSize},${tooltipHeight} 
                L 0,${tooltipHeight} 
                Z
              `;
            }

            tooltipBg
              .attr('d', pathData)
              .attr('transform', `translate(${tooltipPosX}, ${tooltipPosY})`);

            tooltipContent
              .attr('transform', `translate(${tooltipPosX + (isLeftSide ? pointerSize : 0) + (padding - bbox.x)}, ${tooltipPosY + (padding - bbox.y)})`);
          }
        }
      })
      .on('mouseleave', function () {
        tooltipGroup.style('display', 'none');
        focusCircleCurrent.style('display', 'none');
        focusCirclePrevious.style('display', 'none');
        verticalLine.style('display', 'none');
      });

    // Legend inline with title
    const legend = svg.append('g')
      .attr('transform', `translate(${margin.left}, 15)`);

    legend.append('circle')
      .attr('r', 4)
      .attr('fill', '#3b82f6')
      .attr('cx', 0)
      .attr('cy', 0);
    
    legend.append('text')
      .attr('x', 10)
      .attr('y', 4)
      .attr('fill', theme.colors.text)
      .attr('font-size', '12px')
      .text('Current year');

    legend.append('circle')
      .attr('r', 4)
      .attr('fill', '#10b981')
      .attr('cx', 110)
      .attr('cy', 0);
    
    legend.append('text')
      .attr('x', 120)
      .attr('y', 4)
      .attr('fill', theme.colors.text)
      .attr('font-size', '12px')
      .text('Previous year');

  }, [data, title]);

  return (
    <div style={{
      background: theme.colors.surface,
      padding: theme.spacing.lg,
      borderRadius: theme.borderRadius.lg,
      boxShadow: theme.shadows.md,
      height: '500px',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <h3 style={{
        color: theme.colors.text,
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.semibold,
        marginBottom: theme.spacing.md,
        fontFamily: theme.typography.fontFamily,
        margin: '0 0 16px 0'
      }}>{title}</h3>
      <div ref={containerRef} style={{ flex: 1, minHeight: 0 }}>
        <svg ref={svgRef} style={{ width: '100%', height: '100%' }}></svg>
      </div>
    </div>
  );
};

// Demo with sample data
const Demo = () => {
  const generateSampleData = (): SalesData[] => {
    const data: SalesData[] = [];
    const now = new Date();
    const currentYear = now.getFullYear();
    const previousYear = currentYear - 1;

    // Generate data for previous year (Sep-Dec)
    for (let month = 8; month < 12; month++) {
      for (let day = 1; day <= 28; day++) {
        data.push({
          date: new Date(previousYear, month, day),
          sales: Math.random() * 1000 + 2000
        });
      }
    }

    // Generate data for current year (Jan-current month)
    const currentMonth = now.getMonth();
    for (let month = 0; month <= currentMonth; month++) {
      const daysInMonth = month === currentMonth ? now.getDate() : 28;
      for (let day = 1; day <= daysInMonth; day++) {
        data.push({
          date: new Date(currentYear, month, day),
          sales: Math.random() * 2000 + 5000
        });
      }
    }

    return data;
  };

  const sampleData = generateSampleData();

  return (
    <div style={{ padding: '20px', background: '#0f172a', minHeight: '100vh' }}>
      <LineChart data={sampleData} title="Sales Trend Over Time" />
    </div>
  );
};

export default Demo;