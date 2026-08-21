import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Receipt, PieChart, BarChart2, CreditCard } from 'lucide-react';
import './BottomNav.css';

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/transactions', label: 'Trans', icon: Receipt },
  { path: '/budget', label: 'Budget', icon: PieChart },
  { path: '/reports', label: 'Reports', icon: BarChart2 },
  { path: '/bills', label: 'Bills', icon: CreditCard },
];

export const BottomNav = () => {
  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon className="nav-icon" size={24} />
            <span className="nav-label">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
