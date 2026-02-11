import { useBirthdaySimulation } from './useBirthdaySimulation';
import { BirthdayGraph } from './BirthdayGraph';
import { BirthdayRoomVisual } from './BirthdayRoomVisual';
import { Button } from '../../ui/Button';
import { Slider } from '../../ui/Slider';
import { ControlPanel } from '../../ui/ControlPanel';
import { ExplanationPanel } from '../../ui/ExplanationPanel';
import { StatsDisplay } from '../../ui/StatsDisplay';
import './BirthdayParadox.css';

export function BirthdayParadox() {
  const {
    state,
    start,
    pause,
    reset,
    setSpeed,
    setTrials,
    resultsRef,
    roomRef,
  } = useBirthdaySimulation();

  const { isRunning, speed, trialsPerSize, currentGroupSize, results, theoreticalCurve, maxGroupSize, isComplete } = state;

  // Find the empirical probability at group size 23 (if computed yet)
  const result23 = results.find((r) => r.groupSize === 23);
  const progressPercent = Math.min(
    100,
    Math.round(((currentGroupSize - 2) / (maxGroupSize - 1)) * 100)
  );

  const stats = [
    { label: 'Progress', value: `${progressPercent}%` },
    { label: 'Current Group Size', value: currentGroupSize > maxGroupSize ? 'Done' : currentGroupSize },
    { label: 'Trials per Size', value: trialsPerSize.toLocaleString() },
    { label: 'P(collision) at 23', value: result23 ? result23.empirical.toFixed(4) : '--' },
    { label: 'Theoretical at 23', value: '0.5073' },
    { label: 'Sizes Computed', value: results.length },
  ];

  return (
    <div className="birthday-layout">
      {/* Left column: controls */}
      <div className="birthday-controls">
        <ControlPanel>
          <div className="birthday-controls__buttons">
            {!isRunning ? (
              <Button onClick={start} variant="primary" disabled={isComplete}>
                {results.length > 0 && !isComplete ? 'Resume' : 'Start'}
              </Button>
            ) : (
              <Button onClick={pause} variant="secondary">
                Pause
              </Button>
            )}
            <Button onClick={reset} variant="danger" disabled={isRunning}>
              Reset
            </Button>
          </div>

          <Slider
            label="Speed (sizes/frame)"
            min={1}
            max={10}
            step={1}
            value={speed}
            onChange={setSpeed}
          />

          <Slider
            label="Trials per Size"
            min={100}
            max={5000}
            step={100}
            value={trialsPerSize}
            onChange={setTrials}
          />

          <StatsDisplay stats={stats} />
        </ControlPanel>

        <ExplanationPanel title="How it works">
          <p>
            The <strong>Birthday Paradox</strong> asks: in a group of n people,
            what is the probability that at least two share the same birthday?
          </p>
          <p>
            Surprisingly, with just <strong>23 people</strong> there is a
            50% chance of a shared birthday. With 70 people it is over 99.9%.
          </p>
          <p>
            This simulation runs thousands of random trials for each group size
            and compares the empirical results against the exact theoretical
            probability curve.
          </p>
        </ExplanationPanel>
      </div>

      {/* Right column: visualizations */}
      <div className="birthday-visuals">
        <div className="birthday-graph-container">
          <BirthdayGraph
            resultsRef={resultsRef}
            theoreticalCurve={theoreticalCurve}
            maxGroupSize={maxGroupSize}
          />
        </div>
        <div className="birthday-room-container">
          <BirthdayRoomVisual roomRef={roomRef} />
        </div>
      </div>
    </div>
  );
}
