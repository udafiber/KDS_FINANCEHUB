import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';

export const AppLayout = () => {
  return (
    <>
      <div className="page-container">
        <Outlet />
      </div>
      <BottomNav />
    </>
  );
};
