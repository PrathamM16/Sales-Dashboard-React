import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { RegionData } from '../../../types';
import { theme } from '../../../styles/theme';
import { ChartContainer, ChartTitle, ChartWrapper } from './PieChart.styles';

interface PieChartProps {
  data: RegionData[];
  title?: string;
}

const PieChart: React.FC<PieChartProps> = ({ data, title = 'Sales by Region' }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || data.length === 0) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    const radius = Math.min(width, height) / 2 - 40;

  
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

   
    const color = d3.scaleOrdinal<string>()
      .domain(data.map(d => d.region))
      .range(theme.chartColors);

   
    const pie = d3.pie<RegionData>()
      .value(d => d.sales)
      .sort(null);

    
    const arc = d3.arc<d3.PieArcDatum<RegionData>>()
      .innerRadius(0)
      .outerRadius(radius);

    const arcHover = d3.arc<d3.PieArcDatum<RegionData>>()
      .innerRadius(0)
      .outerRadius(radius + 10);

 
    const slices = g.selectAll<SVGPathElement, d3.PieArcDatum<RegionData>>('.slice')
      .data(pie(data))
      .enter()
      .append('path')
      .attr('class', 'slice')
      .attr('fill', d => color(d.data.region) as string)
      .attr('d', d => arc(d) ?? '');

    
    slices
      .transition()
      .duration(800)
      .attrTween('d', function (d) {
        const interpolate = d3.interpolate(
          { startAngle: 0, endAngle: 0 },
          d
        );
        return function (t) {
          const interpolated = interpolate(t) as d3.PieArcDatum<RegionData>;
          return arc(interpolated) || '';
        };
      });

    
    const labelArc = d3.arc<d3.PieArcDatum<RegionData>>()
      .innerRadius(radius * 0.6)
      .outerRadius(radius * 0.6);

   
    g.selectAll<SVGTextElement, d3.PieArcDatum<RegionData>>('.label')
      .data(pie(data))
      .enter()
      .append('text')
      .attr('class', 'label')
      .attr('transform', d => `translate(${labelArc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('opacity', 0)
      .style('font-weight', 'bold')
      .text(d => `${d.data.region}\n${d.data.percentage.toFixed(1)}%`)
      .transition()
      .delay(800)
      .duration(500)
      .attr('opacity', 1);

  
    slices
      .on('mouseenter', function (event: MouseEvent, d: d3.PieArcDatum<RegionData>) {
        d3.select(this)
          .transition()
          .duration(200)
        
          .attr('d', arcHover(d) ?? '');

        g.append('text')
          .attr('class', 'tooltip')
          .attr('text-anchor', 'middle')
          .attr('y', -radius - 20)
          .attr('fill', theme.colors.text)
          .attr('font-weight', 'bold')
          .attr('font-size', '14px')
          .text(`${d.data.region}: $${(d.data.sales / 1000).toFixed(1)}k`);
      })
      .on('mouseleave', function (event: MouseEvent, d: d3.PieArcDatum<RegionData>) {
        d3.select(this)
          .transition()
          .duration(200)
          
          .attr('d', arc(d) ?? '');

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

export default PieChart;
