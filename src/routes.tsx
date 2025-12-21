import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { SignIn, SignUp } from '@clerk/clerk-react';
import { clerkAppearance } from './config/clerkAppearance';
import { Dashboard } from './components/Dashboard';
import { WatchlistView } from './components/WatchlistView';
import { Portfolio } from './components/Portfolio';
import { DetailsView } from './components/DetailsView';
import { PageTransition } from './components/PageTransition';

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={
        <PageTransition key="dashboard">
          <div className="mb-10">
            <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">Market Intelligence</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 font-bold text-sm uppercase tracking-widest">Global Asset Terminal • Real-Time Order Flow</p>
          </div>
          <Dashboard />
        </PageTransition>
      } />
      <Route path="/watchlist" element={
        <PageTransition key="watchlist">
          <WatchlistView />
        </PageTransition>
      } />
      <Route path="/portfolio" element={
        <PageTransition key="portfolio">
          <div className="mb-10">
            <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">Strategy Vault</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 font-bold text-sm uppercase tracking-widest">Aggregate Position Management</p>
          </div>
          <Portfolio />
        </PageTransition>
      } />
      <Route path="/coin/:coinId" element={
        <PageTransition key="details">
          <DetailsView />
        </PageTransition>
      } />
      <Route path="/sign-in/*" element={
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4">
          <SignIn
            routing="path"
            path="/sign-in"
            signUpUrl="/sign-up"
            appearance={clerkAppearance}
          />
        </div>
      } />
      <Route path="/sign-up/*" element={
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4">
          <SignUp
            routing="path"
            path="/sign-up"
            signInUrl="/sign-in"
            appearance={clerkAppearance}
          />
        </div>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

