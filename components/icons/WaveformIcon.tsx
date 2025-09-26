import React from 'react';

export const WaveformIcon: React.FC<{ className?: string }> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 10v4m4-6v8m4-10v12m4-10v8m4-6v4" />
  </svg>
);