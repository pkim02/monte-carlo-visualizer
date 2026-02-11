import { useState } from 'react';
import './ExplanationPanel.css';

export function ExplanationPanel({ title, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="explanation-panel">
      <button className="explanation-panel__toggle" onClick={() => setOpen(!open)}>
        <span className="explanation-panel__title">{title}</span>
        <span className={`explanation-panel__arrow ${open ? 'open' : ''}`}>&#9662;</span>
      </button>
      {open && <div className="explanation-panel__content">{children}</div>}
    </div>
  );
}
