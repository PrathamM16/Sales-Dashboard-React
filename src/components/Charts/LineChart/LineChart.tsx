import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { SalesData } from '../../../types';
import { theme } from '../../../styles/theme';
import { ChartContainer, ChartTitle, ChartWrapper } from './LineChart.styles';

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
        sales: d3.sum(values, v => v.sales)
      })
    ).sort((a, b) => a.date.getTime() - b.date.getTime());

    // Scales
    const xScale = d3.scaleTime()
      .domain(d3.extent(aggregatedData, d => d.date) as [Date, Date])
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(aggregatedData, d => d.sales) || 0])
      .range([innerHeight, 0])
      .nice();

    // Axes
    g.append('g')
      .attr('class', 'axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale).ticks(6));

    g.append('g')
      .attr('class', 'axis')
      .call(d3.axisLeft(yScale).ticks(5).tickFormat(d => `${(d as number / 1000).toFixed(0)}k`));

    // Line generator
    const line = d3.line<{ date: Date; sales: number }>()
      .x(d => xScale(d.date))
      .y(d => yScale(d.sales))
      .curve(d3.curveMonotoneX);

    // Draw line
    const path = g.append('path')
      .datum(aggregatedData)
      .attr('class', 'line')
      .attr('d', line)
      .attr('stroke', theme.colors.primary)
      .attr('stroke-width', 2.5)
      .attr('fill', 'none');

    // Animate line
    const totalLength = path.node()?.getTotalLength() || 0;
    path
      .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
      .attr('stroke-dashoffset', totalLength)
      .transition()
      .duration(1500)
      .attr('stroke-dashoffset', 0);

    // Add dots
    const dots = g.selectAll('.dot')
      .data(aggregatedData)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', d => xScale(d.date))
      .attr('cy', d => yScale(d.sales))
      .attr('r', 0)
      .attr('fill', theme.colors.primary);

    dots.transition()
      .delay((d, i) => i * 20)
      .duration(500)
      .attr('r', 4);

    // Tooltips
    dots.on('mouseenter', function(event, d) {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('r', 6)
        .attr('fill', theme.colors.secondary);

      g.append('text')
        .attr('class', 'tooltip')
        .attr('x', xScale(d.date))
        .attr('y', yScale(d.sales) - 15)
        .attr('text-anchor', 'middle')
        .attr('fill', theme.colors.text)
        .attr('font-weight', 'bold')
        .text(`${(d.sales / 1000).toFixed(1)}k`);
    })
    .on('mouseleave', function() {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('r', 4)
        .attr('fill', theme.colors.primary);

      g.selectAll('.tooltip').remove();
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

export default LineChart;