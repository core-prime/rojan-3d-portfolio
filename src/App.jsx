import React, { useState } from 'react';
import BiosScreen from './components/BiosScreen';
import AuthenticDeskScene from './components/AuthenticDeskScene';

export default function App() {
  const [booted, setBooted] = useState(false);

  return (
    <div className="app-root">
      {!booted ? (
        <BiosScreen onStart={() => setBooted(true)} />
      ) : (
        <AuthenticDeskScene />
      )}
    </div>
  );
}
