import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Global Initialization
window.activePuzzleState = {
  grid: null,
  isRevealed: false
};

window.forceRevealBoard = function() {
  console.log("Global Force Reveal Triggered (DOM-Attribute Mode)");
  
  // FAIL-SAFE STRATEGY: Use the DOM attributes instead of state variable
  // This ensures that if the grid is visible, it CAN be revealed.
  const inputs = document.querySelectorAll('input[data-answer]');
  
  if (inputs.length === 0) {
      console.warn("No inputs with data-answer found.");
      return;
  }

  inputs.forEach((input) => {
      const el = input as HTMLInputElement;
      const answer = el.getAttribute('data-answer');
      
      if (answer) {
          // 1. Force Value
          el.value = answer;
          
          // 2. Lock
          el.disabled = true;
          
          // 3. Style (Direct override)
          el.style.color = '#dc2626'; // Red-600
          el.style.fontWeight = '800';
          el.style.backgroundColor = '#fff';
          el.classList.add('revealed');
          el.classList.remove('bg-yellow-100', 'bg-blue-100');
      }
  });

  window.activePuzzleState.isRevealed = true;
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);