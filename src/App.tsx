import React from 'react';
import Dashboard from './components/Dashboard/Dashboard';
import { AppContainer } from './App.styles';

const App: React.FC = () => {
  return (
    <AppContainer>
      <Dashboard />
    </AppContainer>
  );
};

export default App;