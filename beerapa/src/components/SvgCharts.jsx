import React, { useState } from 'react';

// Radar Chart Component
export const RadarChart = ({ data, size = 300 }) => {
  const center = size / 2;
  const radius = (size / 2) * 0.7;
  const categories = Object.keys(data);
  const totalCategories = categories.length;

  // Calculate coordinates for vertices
  const getCoordinates = (index, value) => {
    const angle = (Math.PI * 2 / totalCategories) * index - Math.PI / 2;
    const distance = (value / 100) * radius;
    const x = center + distance * Math.cos(angle);
    const y = center + distance * Math.sin(angle);
    return { x, y };
  };

  // Generate grid lines (concentric pentagons/polygons)
  const levels = [20, 40, 60, 80, 100];
  const gridPolygons = levels.map((level) => {
    const points = Array.from({ length: totalCategories })
      .map((_, i) => {
        const { x, y } = getCoordinates(i, level);
        return `${x},${y}`;
      })
      .join(' ');
    return points;
  });

  // Calculate coordinates for actual data points
  const dataPoints = categories.map((cat, i) => getCoordinates(i, data[cat]));
  const dataPathString = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
        {/* Grids */}
        {gridPolygons.map((points, idx) => (
          <polygon
            key={idx}
            points={points}
            fill="none"
            stroke="var(--card-border)"
            strokeWidth="1"
          />
        ))}

        {/* Axis Lines */}
        {Array.from({ length: totalCategories }).map((_, i) => {
          const outerPt = getCoordinates(i, 100);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={outerPt.x}
              y2={outerPt.y}
              stroke="var(--card-border)"
              strokeWidth="1.5"
            />
          );
        })}

        {/* Data Area */}
        <polygon
          points={dataPathString}
          fill="rgba(30, 58, 138, 0.25)"
          stroke="var(--primary-color)"
          strokeWidth="3"
        />

        {/* Data Points */}
        {dataPoints.map((pt, i) => (
          <circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r="5"
            fill="var(--secondary-color)"
            stroke="white"
            strokeWidth="1.5"
            style={{ filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.15))' }}
          />
        ))}

        {/* Axis Labels */}
        {categories.map((cat, i) => {
          const labelPt = getCoordinates(i, 122);
          // Adjust text alignment based on position
          let textAnchor = 'middle';
          if (labelPt.x < center - 20) textAnchor = 'end';
          else if (labelPt.x > center + 20) textAnchor = 'start';

          return (
            <text
              key={i}
              x={labelPt.x}
              y={labelPt.y + 4}
              fontSize="12"
              fontWeight="600"
              fill="var(--text-color)"
              textAnchor={textAnchor}
            >
              {cat}
            </text>
          );
        })}
      </svg>
    </div>
  );
};

// Donut/Pie Chart Component
export const DonutChart = ({ data, size = 260 }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  const radius = 70;
  const strokeWidth = 24;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <g transform={`rotate(-90 ${center} ${center})`}>
          {data.map((item, index) => {
            const percent = (item.value / total) * 100;
            const strokeLength = (percent / 100) * circumference;
            const strokeOffset = circumference - (accumulatedPercent / 100) * circumference;
            accumulatedPercent += percent;

            const isHovered = hoveredIndex === index;

            return (
              <circle
                key={index}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={isHovered ? strokeWidth + 6 : strokeWidth}
                strokeDasharray={`${strokeLength} ${circumference}`}
                strokeDashoffset={strokeOffset}
                style={{
                  transition: 'stroke-width 0.2s ease, filter 0.2s ease',
                  cursor: 'pointer',
                  filter: isHovered ? 'drop-shadow(0 4px 6px rgba(0,0,0,0.15))' : 'none'
                }}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            );
          })}
        </g>

        {/* Center Information */}
        <foreignObject
          x={center - radius + 15}
          y={center - radius + 15}
          width={(radius - 15) * 2}
          height={(radius - 15) * 2}
        >
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            textAlign: 'center',
            fontFamily: 'var(--font-heading)'
          }}>
            {hoveredIndex !== null ? (
              <>
                <span style={{ fontSize: '20px', fontWeight: '800', color: data[hoveredIndex].color }}>
                  {Math.round((data[hoveredIndex].value / total) * 100)}%
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>
                  {data[hoveredIndex].label}
                </span>
              </>
            ) : (
              <>
                <span style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-color)' }}>
                  {total}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>
                  Surveys
                </span>
              </>
            )}
          </div>
        </foreignObject>
      </svg>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginTop: '15px', justifyContent: 'center' }}>
        {data.map((item, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              opacity: hoveredIndex === null || hoveredIndex === index ? 1 : 0.5
            }}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <div style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: item.color }} />
            <span>{item.label} ({item.value})</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Bar Chart Component (Horizontal Layout for better readability)
export const BarChart = ({ data }) => {
  const maxVal = Math.max(...data.map(d => d.value), 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '100%' }}>
      {data.map((item, index) => {
        const percentage = (item.value / maxVal) * 100;
        return (
          <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '700' }}>
              <span>{item.label}</span>
              <span>{item.value}%</span>
            </div>
            <div style={{
              height: '16px',
              width: '100%',
              backgroundColor: 'var(--card-border)',
              borderRadius: '8px',
              overflow: 'hidden',
              display: 'flex'
            }}>
              <div style={{
                width: `${percentage}%`,
                backgroundColor: item.color || 'var(--primary-color)',
                borderRadius: '8px',
                transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
              }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Line/Trend Chart Component
export const LineChart = ({ data, width = 500, height = 200 }) => {
  if (!data || data.length === 0) return null;

  const padding = 30;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const maxVal = 100;
  const minVal = 0;

  // Calculate coordinates
  const points = data.map((item, index) => {
    const x = padding + (index / (data.length - 1 || 1)) * chartWidth;
    const y = padding + chartHeight - ((item.value - minVal) / (maxVal - minVal)) * chartHeight;
    return { x, y, label: item.label, value: item.value };
  });

  // Generate SVG Path
  const pathD = points.length > 0 
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  // Generate Area Path (for translucent fill under the line)
  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
    : '';

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ minWidth: `${width}px`, overflow: 'visible' }}>
        {/* Horizontal Grid lines */}
        {[0, 25, 50, 75, 100].map((val, i) => {
          const y = padding + chartHeight - (val / 100) * chartHeight;
          return (
            <g key={i}>
              <line
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="var(--card-border)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text x={padding - 10} y={y + 4} fontSize="10" fill="var(--text-muted)" textAnchor="end">
                {val}%
              </text>
            </g>
          );
        })}

        {/* Filled Area */}
        {areaD && (
          <path
            d={areaD}
            fill="rgba(16, 185, 129, 0.1)"
          />
        )}

        {/* Trend Line */}
        {pathD && (
          <path
            d={pathD}
            fill="none"
            stroke="var(--secondary-color)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Dots & Tooltips */}
        {points.map((pt, i) => (
          <g key={i} style={{ cursor: 'pointer' }}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r="6"
              fill="white"
              stroke="var(--secondary-color)"
              strokeWidth="2.5"
            />
            {/* Value indicator text */}
            <text
              x={pt.x}
              y={pt.y - 12}
              fontSize="11"
              fontWeight="700"
              fill="var(--text-color)"
              textAnchor="middle"
            >
              {pt.value}%
            </text>
            {/* X Axis Label */}
            <text
              x={pt.x}
              y={height - padding + 18}
              fontSize="10"
              fontWeight="600"
              fill="var(--text-muted)"
              textAnchor="middle"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
