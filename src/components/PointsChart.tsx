import { LineChart, type LineSeriesOption } from 'echarts/charts';
import { GridComponent, type GridComponentOption, TooltipComponent, type TooltipComponentOption } from 'echarts/components';
import { type ComposeOption, type ECharts, init, use } from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import { type KeyboardEvent, useEffect, useRef } from 'react';
import { formatDay, opponentLabel } from '../lib/format.ts';
import { type FinalGame, won } from '../lib/overview.ts';

use([LineChart, GridComponent, TooltipComponent, SVGRenderer]);
type Option = ComposeOption<LineSeriesOption | GridComponentOption | TooltipComponentOption>;

// The SVG renderer passes these names straight to the page, so light and dark mode follow the CSS.
const OWN = 'var(--own)';
const OPPONENT = 'var(--opponent)';
const text = { color: 'var(--muted)', fontSize: 13, fontFamily: 'system-ui, sans-serif' };

/** Built from text nodes, never from HTML strings, because names come from a downloaded file. */
function tooltip(g: FinalGame): HTMLElement {
  const box = document.createElement('div');
  const line = (content: string, className = '') => {
    const p = document.createElement('p');
    p.className = className;
    p.textContent = content;
    box.append(p);
  };
  line(`${formatDay(g.date, 'weekday')}, ${opponentLabel(g)}`);
  line(`${g.score} Warriors`, 'key own');
  line(`${g.opponentScore} ${g.opponent.name}`, 'key opponent');
  line(`${won(g) ? 'Won' : 'Lost'} by ${Math.abs(g.score - g.opponentScore)}`);
  return box;
}

const option = (games: FinalGame[]): Option => ({
  animation: false,
  grid: { left: 48, right: 12, top: 34, bottom: 52 },
  tooltip: {
    trigger: 'axis',
    confine: true,
    className: 'chart-tooltip',
    axisPointer: { type: 'line', lineStyle: { color: 'var(--muted)', type: 'solid', width: 1 } },
    formatter: (params) => {
      const first = Array.isArray(params) ? params[0] : params;
      return first ? tooltip(games[first.dataIndex]!) : '';
    },
  },
  xAxis: {
    type: 'category',
    data: games.map((g) => formatDay(g.date)),
    name: 'Game date (Pacific time)',
    nameLocation: 'middle',
    nameGap: 32,
    nameTextStyle: text,
    axisLabel: { ...text, hideOverlap: true },
    axisTick: { show: false },
    axisLine: { lineStyle: { color: 'var(--line)' } },
  },
  yAxis: {
    type: 'value',
    name: 'Points',
    nameTextStyle: { ...text, align: 'right', padding: [0, 6, 0, 0] },
    scale: true,
    axisLabel: text,
    splitLine: { lineStyle: { color: 'var(--line)' } },
  },
  series: [
    { name: 'Opponent', data: games.map((g) => g.opponentScore), color: OPPONENT, dash: [5, 4] as number[] },
    { name: 'Warriors', data: games.map((g) => g.score), color: OWN, dash: 'solid' as const },
  ].map(({ name, data, color, dash }) => ({
    type: 'line',
    name,
    data,
    symbol: 'circle',
    symbolSize: 8,
    // One game alone makes no line, so it needs a visible dot.
    showSymbol: games.length === 1,
    lineStyle: { color, width: 2, type: dash, cap: 'round', join: 'round' },
    itemStyle: { color, borderColor: 'var(--page)', borderWidth: 1 },
    emphasis: { disabled: true },
  })),
});

export default function PointsChart({ games }: { games: FinalGame[] }) {
  const element = useRef<HTMLDivElement>(null);
  const chart = useRef<ECharts>(null);
  const selected = useRef(games.length - 1);

  useEffect(() => {
    const instance = init(element.current!, null, { renderer: 'svg' });
    chart.current = instance;
    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(element.current!);
    return () => {
      observer.disconnect();
      instance.dispose();
    };
  }, []);

  useEffect(() => {
    selected.current = games.length - 1;
    chart.current!.setOption(option(games), true);
  }, [games]);

  const show = (index: number) => {
    selected.current = Math.max(0, Math.min(games.length - 1, index));
    chart.current!.dispatchAction({ type: 'showTip', seriesIndex: 1, dataIndex: selected.current });
  };
  const hide = () => chart.current!.dispatchAction({ type: 'hideTip' });

  const onKeyDown = (event: KeyboardEvent) => {
    const targets: Record<string, number> = {
      ArrowLeft: selected.current - 1, ArrowRight: selected.current + 1, Home: 0, End: games.length - 1,
    };
    const target = targets[event.key];
    if (event.key === 'Escape') hide();
    if (target === undefined) return;
    event.preventDefault();
    show(target);
  };

  return (
    <figure>
      <figcaption className="legend">
        <span className="key own">Warriors</span>
        <span className="key opponent">Opponent</span>
      </figcaption>
      <div
        ref={element}
        className="chart"
        role="img"
        tabIndex={0}
        aria-label={`Line chart of points scored and allowed in ${games.length} games. Use the left and right arrow keys to read each game, or open the table below.`}
        onKeyDown={onKeyDown}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) show(selected.current); }}
        onBlur={hide}
      />
    </figure>
  );
}
