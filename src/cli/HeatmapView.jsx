import React from 'react';
import { buildWeeks, buildMonthLabels, timeAgo } from '../gui/widgets/ActivityHeatmap.jsx';
import styles from './HeatmapView.module.css';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Same titles / profile links the GUI widgets use
export const HEATMAP_SOURCES = {
  github: {
    title: 'GitHub Activity',
    profileUrl: 'https://github.com/krishthakur248',
    noun: 'contribution',
    bigLabel: 'contributions in the past year',
  },
  leetcode: {
    title: 'LeetCode Activity',
    profileUrl: 'https://leetcode.com/krishthakur248',
    noun: 'submission',
    bigLabel: 'submissions in the past year',
  },
};

/** Hover text for one day cell, e.g. "3 contributions on Nov 5, 2026" */
function cellTitle(day, noun) {
  const dateStr = new Date(day.date + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  if (day.count === 0) return `No ${noun}s on ${dateStr}`;
  return `${day.count} ${day.count === 1 ? noun : `${noun}s`} on ${dateStr}`;
}

/**
 * Terminal version of the GUI activity heatmap.
 * Props:
 *   source:    'github' | 'leetcode'
 *   activity:  the object returned by activityService (has updatedAt, github, leetcode)
 */
export default function HeatmapView({ source, activity }) {
  const meta = HEATMAP_SOURCES[source];
  const src = activity?.[source];

  // Same failure case the GUI shows: this source could not be loaded
  if (!src || src.status !== 'ok' || !src.data) {
    return (
      <div className={styles.block}>
        <div className={styles.header}>
          <span className={styles.title}>{meta.title}</span>
        </div>
        <div className={styles.error}>
          Couldn&apos;t load {meta.title}
          {src?.reason ? ` (${src.reason})` : ''}
        </div>
        <a className={styles.link} href={meta.profileUrl} target="_blank" rel="noopener noreferrer">
          View profile ↗
        </a>
      </div>
    );
  }

  const data = src.data;
  const weeks = buildWeeks(data.days);
  const monthLabels = buildMonthLabels(weeks);

  const stats = [
    { label: 'total active days', value: data.activeDays },
    { label: 'max streak', value: data.maxStreak },
    { label: 'current streak', value: data.currentStreak },
    ...(source === 'leetcode' && data.totalSolved != null
      ? [{ label: 'problems solved', value: data.totalSolved }]
      : []),
  ];

  return (
    <div className={styles.block}>
      {/* Header */}
      <div className={styles.header}>
        <span className={styles.title}>{meta.title}</span>
        {activity.updatedAt && (
          <span className={styles.updated}>Updated {timeAgo(activity.updatedAt)}</span>
        )}
        <a className={styles.link} href={meta.profileUrl} target="_blank" rel="noopener noreferrer">
          View profile ↗
        </a>
      </div>

      {/* Big number + stats */}
      <div className={styles.big}>
        <strong>{data.total.toLocaleString()}</strong>
        <span className={styles.bigLabel}> {meta.bigLabel}</span>
      </div>
      <div className={styles.stats}>
        {stats.map((s) => (
          <span key={s.label}>
            <span className={styles.statValue}>{s.value}</span>
            <span className={styles.statLabel}>{s.label}</span>
          </span>
        ))}
      </div>

      {/* Grid */}
      <div className={styles.gridWrap}>
        <div className={styles.inner} style={{ '--weeks': weeks.length }}>
          <div className={styles.months} aria-hidden="true">
            {monthLabels.map((ml) => (
              <span
                key={ml.key}
                className={styles.month}
                style={{ gridColumnStart: ml.weekIndex + 1 }}
              >
                {ml.label}
              </span>
            ))}
          </div>

          <div className={styles.body}>
            <div className={styles.dayLabels} aria-hidden="true">
              {DAY_LABELS.map((d, i) => (
                <span key={d} className={i % 2 === 0 ? styles.dayLabel : styles.dayLabelHidden}>
                  {d}
                </span>
              ))}
            </div>

            <div className={styles.cells} role="img" aria-label={`${meta.title} heatmap`}>
              {weeks.map((week, wi) =>
                week.map((day, di) => (
                  <div
                    key={`${wi}-${di}`}
                    className={`${styles.cell} ${day._pad ? styles.cellPad : ''}`}
                    data-level={day._pad ? 0 : day.level}
                    title={day._pad ? undefined : cellTitle(day, meta.noun)}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className={styles.legend} aria-hidden="true">
        <span className={styles.legendLabel}>Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <div key={l} className={`${styles.cell} ${styles.legendCell}`} data-level={l} />
        ))}
        <span className={styles.legendLabel}>More</span>
      </div>
    </div>
  );
}
