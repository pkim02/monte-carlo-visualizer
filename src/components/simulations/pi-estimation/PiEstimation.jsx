import { Button } from '../../ui/Button';
import { Slider } from '../../ui/Slider';
import { ControlPanel } from '../../ui/ControlPanel';
import { ExplanationPanel } from '../../ui/ExplanationPanel';
import { StatsDisplay } from '../../ui/StatsDisplay';

import { usePiSimulation } from './usePiSimulation';
import { PiCanvas } from './PiCanvas';
import { PiConvergenceGraph } from './PiConvergenceGraph';
import './PiEstimation.css';

export function PiEstimation() {
  const {
    stats,
    isRunning,
    speed,
    setSpeed,
    start,
    pause,
    reset,
    pointsRef,
    historyRef,
  } = usePiSimulation();

  const displayStats = [
    { label: 'Total Points', value: stats.totalCount.toLocaleString() },
    { label: 'Inside Circle', value: stats.insideCount.toLocaleString() },
    { label: '\u03C0 Estimate', value: stats.piEstimate.toFixed(6) },
    { label: 'Actual \u03C0', value: Math.PI.toFixed(6) },
    {
      label: 'Error',
      value:
        stats.totalCount > 0
          ? Math.abs(stats.piEstimate - Math.PI).toFixed(6)
          : '—',
    },
  ];

  return (
    <div className="pi-layout">
      {/* ---- Left sidebar ---- */}
      <div className="pi-sidebar">
        <ControlPanel>
          <div className="pi-buttons">
            <Button
              variant="primary"
              onClick={isRunning ? pause : start}
            >
              {isRunning ? 'Pause' : 'Start'}
            </Button>
            <Button variant="danger" onClick={reset} disabled={isRunning}>
              Reset
            </Button>
          </div>

          <Slider
            label="Speed (points / frame)"
            min={1}
            max={200}
            step={1}
            value={speed}
            onChange={setSpeed}
          />
        </ControlPanel>

        <StatsDisplay stats={displayStats} />

        <ExplanationPanel title="How It Works">
          <p>
            We throw random darts at a 2 x 2 square with an inscribed unit
            circle. A dart lands <strong>inside</strong> the circle when
            x<sup>2</sup> + y<sup>2</sup> &le; 1.
          </p>
          <p>
            The ratio of the circle's area (&pi;r<sup>2</sup> = &pi;) to the
            square's area (4) equals &pi;/4. So:
          </p>
          <p style={{ textAlign: 'center', fontWeight: 600 }}>
            &pi; &approx; 4 &times; (inside / total)
          </p>
          <p>
            As the number of random samples grows, the estimate converges to
            the true value of &pi; by the Law of Large Numbers.
          </p>
        </ExplanationPanel>
      </div>

      {/* ---- Right visualizations ---- */}
      <div className="pi-visuals">
        <div className="pi-canvas-wrapper">
          <PiCanvas pointsRef={pointsRef} />
        </div>
        <div className="pi-graph-wrapper">
          <PiConvergenceGraph historyRef={historyRef} />
        </div>
      </div>
    </div>
  );
}
