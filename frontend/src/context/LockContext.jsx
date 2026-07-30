import React, { createContext, useContext, useState } from 'react';

const LockContext = createContext();

export function LockProvider({ children }) {
  const [isInterviewLocked, setIsInterviewLocked] = useState(false);

  const lockInterview = () => setIsInterviewLocked(true);
  const unlockInterview = () => setIsInterviewLocked(false);

  return (
    <LockContext.Provider value={{ isInterviewLocked, lockInterview, unlockInterview }}>
      {children}
    </LockContext.Provider>
  );
}

export function useLock() {
  const context = useContext(LockContext);
  if (!context) {
    throw new Error('useLock must be used within a LockProvider');
  }
  return context;
}
