import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { ScatterData } from '../../../types';
import { theme } from '../../../styles/theme';
import { ChartContainer, ChartTitle, ChartWrapper } from './ScatterPlot.styles';

interface ScatterPlotProps {
  data: ScatterData[];
  title?: string;
}

const ScatterPlot: React.FC<ScatterPlotProps> = ({ 
  data, 
  title = 'Revenue vs Profit Analysis' 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || data.length === 0) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const margin = { top: 20, right: 120, bottom: 60, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.revenue) || 0])
      .range([0, innerWidth])
      .nice();

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.profit) || 0])
      .range([innerHeight, 0])
      .nice();

    const categories = Array.from(new Set(data.map(d => d.category)));
    const colorScale = d3.scaleOrdinal()
      .domain(categories)
      .range(theme.chartColors);

    // Axes
    g.append('g')
      .attr('class', 'axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale).ticks(5).tickFormat(d => `$${(d as number / 1000).toFixed(0)}k`));

    g.append('g')
      .attr('class', 'axis')
      .call(d3.axisLeft(yScale).ticks(5).tickFormat(d => `$${(d as number / 1000).toFixed(0)}k`));

    // Axis labels
    g.append('text')
      .attr('x', innerWidth / 2)
      .attr('y', innerHeight + 45)
      .attr('text-anchor', 'middle')
      .attr('fill', theme.colors.text)
      .attr('font-size', '12px')
      .text('Revenue');

    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerHeight / 2)
      .attr('y', -45)
      .attr('text-anchor', 'middle')
      .attr('fill', theme.colors.text)
      .attr('font-size', '12px')
      .text('Profit');

    // Draw dots
    const dots = g.selectAll('.dot')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', d => xScale(d.revenue))
      .attr('cy', d => yScale(d.profit))
      .attr('r', 0)
      .attr('fill', d => colorScale(d.category) as string)
      .attr('opacity', 0.7);

    // Animate dots
    dots.transition()
      .delay((d, i) => i * 10)
      .duration(800)
      .attr('r', 6);

    // Tooltips
    dots.on('mouseenter', function(event, d) {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('r', 10)
        .attr('opacity', 1);

      g.append('text')
        .attr('class', 'tooltip')
        .attr('x', xScale(d.revenue) + 15)
        .attr('y', yScale(d.profit) - 10)
        .attr('fill', theme.colors.text)
        .attr('font-weight', 'bold')
        .attr('font-size', '11px')
        .text(`${d.category}: R$${(d.revenue / 1000).toFixed(1)}k, P$${(d.profit / 1000).toFixed(1)}k`);
    })
    .on('mouseleave', function() {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('r', 6)
        .attr('opacity', 0.7);

      g.selectAll('.tooltip').remove();
    });

    // Legend
    const legend = svg.append('g')
      .attr('transform', `translate(${width - margin.right + 10},${margin.top})`);

    categories.forEach((category, i) => {
      const legendRow = legend.append('g')
        .attr('transform', `translate(0,${i * 25})`);

      legendRow.append('circle')
        .attr('r', 6)
        .attr('fill', colorScale(category) as string);

      legendRow.append('text')
        .attr('x', 15)
        .attr('y', 4)
        .attr('fill', theme.colors.text)
        .attr('font-size', '11px')
        .text(category);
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

export default ScatterPlot;