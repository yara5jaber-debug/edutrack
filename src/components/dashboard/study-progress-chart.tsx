import { useId } from "react";

export type StudyMonth = {
  key: string;
  label: string;
  minutes: number;
  completedLessons: number;
};

type StudyProgressChartProps = {
  months: StudyMonth[];
};

export default function StudyProgressChart({
  months,
}: StudyProgressChartProps) {
  const gradientId = useId();

  const width = 720;
  const height = 230;
  const left = 45;
  const right = 12;
  const top = 15;
  const bottom = 30;

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const highestValue = Math.max(
    1,
    ...months.map((month) => month.minutes),
  );

  const step = Math.max(1, Math.ceil(highestValue / 4));
  const maximum = step * 4;

  const points = months.map((month, index) => ({
    x:
      left +
      (index / Math.max(1, months.length - 1)) * chartWidth,
    y: top + chartHeight * (1 - month.minutes / maximum),
  }));

  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
    )
    .join(" ");

  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  const baseline = top + chartHeight;

  const area =
    firstPoint && lastPoint
      ? `${line} L ${lastPoint.x} ${baseline} L ${firstPoint.x} ${baseline} Z`
      : "";

  return (
    <div className="mt-4">
      <svg
        role="img"
        aria-label="Minutes studied per month. Detailed values follow in the accessible table."
        viewBox={`0 0 ${width} ${height}`}
        className="block w-full"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop
              offset="0%"
              stopColor="#6366f1"
              stopOpacity="0.22"
            />
            <stop
              offset="100%"
              stopColor="#6366f1"
              stopOpacity="0.01"
            />
          </linearGradient>
        </defs>

        {Array.from({ length: 5 }, (_, index) => {
          const y = top + (index / 4) * chartHeight;
          const value = maximum - index * step;

          return (
            <g key={index}>
              <line
                x1={left}
                x2={width - right}
                y1={y}
                y2={y}
                stroke="var(--border)"
              />

              <text
                x={left - 8}
                y={y + 4}
                textAnchor="end"
                fill="var(--muted)"
                fontSize="11"
              >
                {value}m
              </text>
            </g>
          );
        })}

        {area && (
          <path d={area} fill={`url(#${gradientId})`} />
        )}

        {line && (
          <path
            d={line}
            fill="none"
            stroke="#6366f1"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {months.map((month, index) => (
          <text
            key={month.key}
            x={points[index]?.x}
            y={height - 7}
            textAnchor="middle"
            fill="var(--muted)"
            fontSize="11"
          >
            {month.label}
          </text>
        ))}
      </svg>

        <div className="sr-only">
        <table>        
            <caption>Monthly learning progress</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Minutes studied</th>
            <th scope="col">Lessons completed</th>
          </tr>
        </thead>

        <tbody>
          {months.map((month) => (
            <tr key={month.key}>
              <th scope="row">{month.key}</th>
              <td>{month.minutes.toFixed(1)}</td>
              <td>{month.completedLessons}</td>
            </tr>
          ))}
        </tbody>
            </table>
      </div>
    </div>
  );
}