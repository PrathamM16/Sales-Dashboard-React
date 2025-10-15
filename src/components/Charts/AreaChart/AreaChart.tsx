import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { SalesData } from '../../../types';
import { theme } from '../../../styles/theme';
import { ChartContainer, ChartTitle, ChartWrapper } from './AreaChart.styles';

interface AreaChartProps {
  data: SalesData[];
  title?: string;
}

const AreaChart: React.FC<AreaChartProps> = ({ data, title = 'Profit Trend Over Time' }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || data.length === 0) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const margin = { top: 20, right: 30, bottom: 60, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Aggregate data by date
    const aggregatedData = Array.from(
      d3.group(data, d => d.date.toDateString()),
      ([date, values]) => ({
        date: new Date(date),
        profit: d3.sum(values, v => v.profit)
      })
    ).sort((a, b) => a.date.getTime() - b.date.getTime());

    // Scales
    const xScale = d3.scaleTime()
      .domain(d3.extent(aggregatedData, d => d.date) as [Date, Date])
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(aggregatedData, d => d.profit) || 0])
      .range([innerHeight, 0])
      .nice();

    // Axes
    g.append('g')
      .attr('class', 'axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale).ticks(6));

    g.append('g')
      .attr('class', 'axis')
      .call(d3.axisLeft(yScale).ticks(5).tickFormat(d => `$${(d as number / 1000).toFixed(0)}k`));

    // Area generator
    const area = d3.area<{ date: Date; profit: number }>()
      .x(d => xScale(d.date))
      .y0(innerHeight)
      .y1(d => yScale(d.profit))
      .curve(d3.curveMonotoneX);

    // Line generator
    const line = d3.line<{ date: Date; profit: number }>()
      .x(d => xScale(d.date))
      .y(d => yScale(d.profit))
      .curve(d3.curveMonotoneX);

    // Draw area with gradient
    const gradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'area-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', theme.colors.success)
      .attr('stop-opacity', 0.6);

    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', theme.colors.success)
      .attr('stop-opacity', 0.1);

    // Draw area
    const areaPath = g.append('path')
      .datum(aggregatedData)
      .attr('fill', 'url(#area-gradient)')
      .attr('d', area);

    // Animate area
    areaPath
      .attr('opacity', 0)
      .transition()
      .duration(1000)
      .attr('opacity', 1);

    // Draw line
    const linePath = g.append('path')
      .datum(aggregatedData)
      .attr('fill', 'none')
      .attr('stroke', theme.colors.success)
      .attr('stroke-width', 2.5)
      .attr('d', line);

    // Animate line
    const totalLength = linePath.node()?.getTotalLength() || 0;
    linePath
      .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
      .attr('stroke-dashoffset', totalLength)
      .transition()
      .duration(1500)
      .attr('stroke-dashoffset', 0);

    // Add interaction overlay
    const bisect = d3.bisector((d: { date: Date; profit: number }) => d.date).left;
    
    const focus = g.append('g')
      .style('display', 'none');

    focus.append('circle')
      .attr('r', 5)
      .attr('fill', theme.colors.success);

    focus.append('text')
      .attr('class', 'tooltip')
      .attr('x', 10)
      .attr('y', -10)
      .attr('fill', theme.colors.text)
      .attr('font-weight', 'bold');

    const overlay = g.append('rect')
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'none')
      .attr('pointer-events', 'all')
      .on('mousemove', function(event) {
        const [xPos] = d3.pointer(event);
        const x0 = xScale.invert(xPos);
        const i = bisect(aggregatedData, x0);
        const d = aggregatedData[i];
        
        if (d) {
          focus.style('display', null);
          focus.attr('transform', `translate(${xScale(d.date)},${yScale(d.profit)})`);
          focus.select('text').text(`$${(d.profit / 1000).toFixed(1)}k`);
        }
      })
      .on('mouseout', function() {
        focus.style('display', 'none');
      });
  }, [data]);

  return (
    <ChartContainer>
      <ChartTitle>{title}</ChartTitle>
      <ChartWrapper ref={containerRef}>
        <svg ref={svgRef}></svg>
      </ChartWrapper>
    </ChartContainer>
  );
};

export default AreaChart;