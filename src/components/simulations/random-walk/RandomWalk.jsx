import { Button } from '../../ui/Button';
import { Slider } from '../../ui/Slider';
import { ControlPanel } from '../../ui/ControlPanel';
import { ExplanationPanel } from '../../ui/ExplanationPanel';
import { StatsDisplay } from '../../ui/StatsDisplay';
import { useRandomWalk } from './useRandomWalk';
import { WalkCanvas } from './WalkCanvas';
import { WalkStatsGraph } from './WalkStatsGraph';
import './RandomWalk.css';

export function RandomWalk() {
  const {
    state,
    walkersRef,
    distanceHistoryRef,
    start,
    pause,
    reset,
    setSpeed,
    setStepSize,
    setNumWalkers,
  } = useRandomWalk();

  const { isRunning, speed, stepSize, numWalkers, stepCount, avgDistance, theoreticalDistance } =
    state;

  const stats = [
    { label: 'Steps', value: stepCount.toLocaleString() },
    { label: 'Avg Distance', value: avgDistance.toFixed(2) },
    { label: 'Expected (s\u00B7\u221An)', value: theoreticalDistance.toFixed(2) },
    { label: 'Walkers', value: numWalkers },
  ];

  return (
    <div className="walk-layout">
      {/* --- Left sidebar: controls --- */}
      <div className="walk-sidebar">
        <ControlPanel>
          <div className="walk-buttons">
            {!isRunning ? (
              <Button onClick={start} variant="primary">
                {stepCount === 0 ? 'Start' : 'Resume'}
              </Button>
            ) : (
              <Button onClick={pause} variant="secondary">
                Pause
              </Button>
            )}
            <Button onClick={reset} variant="danger" disabled={isRunning && stepCount === 0}>
              Reset
            </Button>
          </div>

          <Slider
            label="Speed (steps/frame)"
            min={1}
            max={20}
            step={1}
            value={speed}
            onChange={setSpeed}
          />

          <Slider
            label="Step Size"
            min={5}
            max={50}
            step={1}
            value={stepSize}
            onChange={setStepSize}
          />

          <Slider
            label="Number of Walkers"
            min={1}
            max={5}
            step={1}
            value={numWalkers}
            onChange={setNumWalkers}
          />
        </ControlPanel>

        <StatsDisplay stats={stats} />

        <ExplanationPanel title="How It Works">
          <p>
            A <strong>2D random walk</strong> simulates a particle that takes steps of fixed length
            in a random direction at each time step.
          </p>
          <p>
            Each step chooses a random angle &theta; in [0, 2&pi;) and moves by
            (s&middot;cos&theta;, s&middot;sin&theta;) where <em>s</em> is the step size.
          </p>
          <p>
            A key result from probability theory: the <strong>expected distance</strong> from the
            origin after <em>n</em> steps is <strong>s&middot;&radic;n</strong>. The graph below
            compares the actual average distance against this theoretical prediction.
          </p>
          <p>
            This &radic;n scaling is fundamental to diffusion processes in physics, biology, and
            finance.
          </p>
        </ExplanationPanel>
      </div>

      {/* --- Right: canvases --- */}
      <div className="walk-canvases">
        <div className="walk-canvas-container">
          <WalkCanvas walkersRef={walkersRef} />
        </div>
        <div className="walk-graph-container">
          <WalkStatsGraph distanceHistoryRef={distanceHistoryRef} />
        </div>
      </div>
    </div>
  );
}
