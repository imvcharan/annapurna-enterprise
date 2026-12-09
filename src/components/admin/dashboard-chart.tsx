import styles from "@/app/admin/admin.module.css";

export type InquiryTrendPoint = {
  label: string;
  count: number;
};

export default function DashboardChart({
  points,
}: {
  points: InquiryTrendPoint[];
}) {
  const width = 720;
  const height = 220;
  const left = 34;
  const right = 12;
  const top = 14;
  const bottom = 38;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const maxCount = Math.max(1, ...points.map((point) => point.count));
  const slot = points.length > 0 ? chartWidth / points.length : chartWidth;
  const barWidth = Math.max(4, slot * 0.48);
  const gridValues = [...new Set([0, Math.ceil(maxCount / 2), maxCount])];

  return (
    <figure className={styles.chartFigure}>
      <svg
        aria-label="Daily inquiry submissions over the past fourteen days"
        className={styles.chart}
        role="img"
        viewBox={`0 0 ${width} ${height}`}
      >
        {gridValues.map((value, index) => {
          const y = top + chartHeight - (value / maxCount) * chartHeight;
          return (
            <g key={`${value}-${index}`}>
              <line
                className={styles.chartGrid}
                x1={left}
                x2={width - right}
                y1={y}
                y2={y}
              />
              <text className={styles.chartAxis} x={2} y={y + 4}>
                {value}
              </text>
            </g>
          );
        })}
        {points.map((point, index) => {
          const barHeight = (point.count / maxCount) * chartHeight;
          const x = left + index * slot + (slot - barWidth) / 2;
          const y = top + chartHeight - barHeight;
          return (
            <g key={`${point.label}-${index}`}>
              <rect
                className={styles.chartBar}
                height={barHeight}
                rx="4"
                width={barWidth}
                x={x}
                y={y}
              >
                <title>{`${point.label}: ${point.count} inquiries`}</title>
              </rect>
              {(index % 2 === 0 || index === points.length - 1) && (
                <text
                  className={styles.chartLabel}
                  textAnchor="middle"
                  x={x + barWidth / 2}
                  y={height - 12}
                >
                  {point.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className={styles.chartCaption}>
        Inquiry submissions · last 14 days · based on stored form submissions
      </figcaption>
    </figure>
  );
}
