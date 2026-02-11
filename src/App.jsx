import { useState } from 'react';
import { Tabs } from './components/ui/Tabs';
import { PiEstimation } from './components/simulations/pi-estimation/PiEstimation';
import { RandomWalk } from './components/simulations/random-walk/RandomWalk';
import { BirthdayParadox } from './components/simulations/birthday-paradox/BirthdayParadox';
import './App.css';

const TABS = [
  { id: 'pi', label: 'Pi Estimation' },
  { id: 'walk', label: 'Random Walk' },
  { id: 'birthday', label: 'Birthday Paradox' },
];

function App() {
  const [activeTab, setActiveTab] = useState('pi');

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-header__title">
          Monte Carlo <span>Visualizer</span>
        </h1>
        <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
      </header>
      <main className="app-main">
        {activeTab === 'pi' && <PiEstimation />}
        {activeTab === 'walk' && <RandomWalk />}
        {activeTab === 'birthday' && <BirthdayParadox />}
      </main>
    </div>
  );
}

export default App;
