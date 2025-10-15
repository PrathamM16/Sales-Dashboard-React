import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { ProductData } from '../../../types';
import { theme } from '../../../styles/theme';
import { ChartContainer, ChartTitle, ChartWrapper } from './BarChart.styles';

interface BarChartProps {
  data: ProductData[];
  title?: string;
}

const BarChart: React.FC<BarChartProps> = ({ data, title = 'Top Products by Revenue' }) => {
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

    // Sort and take top 10
    const sortedData = [...data].sort((a, b) => b.revenue - a.revenue).slice(0, 10);

    // Scales
    const xScale = d3.scaleBand()
      .domain(sortedData.map(d => d.product))
      .range([0, innerWidth])
      .padding(0.3);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(sortedData, d => d.revenue) || 0])
      .range([innerHeight, 0])
      .nice();

    // Axes
    g.append('g')
      .attr('class', 'axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .attr('transform', 'rotate(-45)')
      .style('text-anchor', 'end');

    g.append('g')
      .attr('class', 'axis')
      .call(d3.axisLeft(yScale).ticks(5).tickFormat(d => `$${(d as number / 1000).toFixed(0)}k`));

    // Bars
    const bars = g.selectAll('.bar')
      .data(sortedData)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d.product) || 0)
      .attr('y', innerHeight)
      .attr('width', xScale.bandwidth())
      .attr('height', 0)
      .attr('fill', theme.colors.primary)
      .attr('rx', 4);

    // Animate bars
    bars.transition()
      .duration(800)
      .attr('y', d => yScale(d.revenue))
      .attr('height', d => innerHeight - yScale(d.revenue));

    // Tooltips
    bars.on('mouseenter', function(event, d) {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('fill', theme.colors.secondary);

      g.append('text')
        .attr('class', 'tooltip')
        .attr('x', (xScale(d.product) || 0) + xScale.bandwidth() / 2)
        .attr('y', yScale(d.revenue) - 10)
        .attr('text-anchor', 'middle')
        .attr('fill', theme.colors.text)
        .attr('font-weight', 'bold')
        .text(`$${(d.revenue / 1000).toFixed(1)}k`);
    })
    .on('mouseleave', function() {
      d3.select(this)
        .transition()
        .duration(200)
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

export default BarChart;