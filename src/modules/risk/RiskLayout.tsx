import React from 'react';
import { Outlet } from 'react-router-dom';

export const RiskLayout: React.FC = () => {
  return (
    <div id="risk-layout-wrapper" className="w-full h-full animate-fadeIn">
      <Outlet />
    </div>
  );
};
