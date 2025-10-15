import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { CustomerData } from '../../../types';
import { theme } from '../../../styles/theme';
import { ChartContainer, ChartTitle, ChartWrapper } from './DonutChart.styles';

interface DonutChartProps {
  data: CustomerData[];
  title?: string;
}

const DonutChart: React.FC<DonutChartProps> = ({ 
  data, 
  title = 'Customer Demographics by Age' 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || data.length === 0) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const radius = Math.min(width, height) / 2 - 40;
    const innerRadius = radius * 0.6;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    // Color scale
    const color = d3.scaleOrdinal<string>()
      .domain(data.map(d => d.ageGroup))
      .range(theme.chartColors);

    // Pie generator
    const pie = d3.pie<CustomerData>()
      .value(d => d.count)
      .sort(null);

    // Arc generators
    const arc = d3.arc<d3.PieArcDatum<CustomerData>>()
      .innerRadius(innerRadius)
      .outerRadius(radius);

    const arcHover = d3.arc<d3.PieArcDatum<CustomerData>>()
      .innerRadius(innerRadius)
      .outerRadius(radius + 10);

    // Draw slices
    const slices = g.selectAll<SVGPathElement, d3.PieArcDatum<CustomerData>>('.slice')
      .data(pie(data))
      .enter()
      .append('path')
      .attr('class', 'slice')
      .attr('fill', d => color(d.data.ageGroup) as string)
      .attr('d', d => arc(d) || '');

    // Animate slices
    slices
      .transition()
      .duration(800)
      .attrTween('d', function (d) {
        const interpolate = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
        return function (t) {
          return arc(interpolate(t)) || '';
        };
      });

    // Add labels
    const labelArc = d3.arc<d3.PieArcDatum<CustomerData>>()
      .innerRadius(radius * 0.8)
      .outerRadius(radius * 0.8);

    g.selectAll<SVGTextElement, d3.PieArcDatum<CustomerData>>('.label')
      .data(pie(data))
      .enter()
      .append('text')
      .attr('class', 'label')
      .attr('transform', d => `translate(${labelArc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('opacity', 0)
      .style('font-weight', 'bold')
      .style('font-size', '11px')
      .text(d => d.data.ageGroup)
      .transition()
      .delay(800)
      .duration(500)
      .attr('opacity', 1);

    // Center text (total customers)
    const totalCustomers = d3.sum(data, d => d.count);

    g.append('text')
      .attr('class', 'center-text')
      .attr('text-anchor', 'middle')
      .attr('y', -10)
      .attr('opacity', 0)
      .text(totalCustomers.toLocaleString())
      .transition()
      .delay(800)
      .duration(500)
      .attr('opacity', 1);

    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('y', 15)
      .attr('fill', theme.colors.textSecondary)
      .attr('font-size', '12px')
      .attr('opacity', 0)
      .text('Total Customers')
      .transition()
      .delay(800)
      .duration(500)
      .attr('opacity', 1);

    // Tooltips (typed safely)
    slices
      .on('mouseenter', function (event: MouseEvent, d: d3.PieArcDatum<CustomerData>) {
        d3.select(this as SVGPathElement)
          .transition()
          .duration(200)
          .attr('d', arcHover(d) || '');

        const percentage = ((d.data.count / totalCustomers) * 100).toFixed(1);

        g.append('text')
          .attr('class', 'tooltip')
          .attr('text-anchor', 'middle')
          .attr('y', -radius - 20)
          .attr('fill', theme.colors.text)
          .attr('font-weight', 'bold')
          .attr('font-size', '14px')
          .text(`${d.data.ageGroup}: ${d.data.count.toLocaleString()} (${percentage}%)`);
      })
      .on('mouseleave', function (event: MouseEvent, d: d3.PieArcDatum<CustomerData>) {
        d3.select(this as SVGPathElement)
          .transition()
          .duration(200)
          .attr('d', arc(d) || '');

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

export default DonutChart;
