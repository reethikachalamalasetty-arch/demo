import React from 'react';

export const CropIcon: React.FC<{ className?: string }> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75H4.5A2.25 2.25 0 002.25 6v12.75c0 1.242.984 2.25 2.19 2.25h12.75c1.206 0 2.19-.933 2.19-2.181V16.5m0-12.75v12.75m0-12.75a2.25 2.25 0 00-2.25-2.25H6.75" />
    </svg>
);
