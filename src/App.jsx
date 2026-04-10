import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Analytics from './pages/Analytics';
import Forecasting from './pages/Forecasting';
import ExpiryPlanner from './pages/ExpiryPlanner';
import Suppliers from './pages/Suppliers';
import Compliance from './pages/Compliance';
import Anomalies from './pages/Anomalies';

const ProtectedRoute = ({ title }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Layout title={title}>
      <Outlet />
    </Layout>
  );
};

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute title="Dashboard" />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
      
      <Route element={<ProtectedRoute title="Inventory Management" />}>
        <Route path="/inventory" element={<Inventory />} />
      </Route>
      
      <Route element={<ProtectedRoute title="Supply Chain Analytics" />}>
        <Route path="/analytics" element={<Analytics />} />
      </Route>

      <Route element={<ProtectedRoute title="Demand Forecasting" />}>
        <Route path="/forecasting" element={<Forecasting />} />
      </Route>

      <Route element={<ProtectedRoute title="Expiry Planner" />}>
        <Route path="/expiry-planner" element={<ExpiryPlanner />} />
      </Route>

      <Route element={<ProtectedRoute title="Supplier Performance" />}>
        <Route path="/suppliers" element={<Suppliers />} />
      </Route>

      <Route element={<ProtectedRoute title="Compliance Standards" />}>
        <Route path="/compliance" element={<Compliance />} />
      </Route>

      <Route element={<ProtectedRoute title="Anomaly Detection" />}>
        <Route path="/anomalies" element={<Anomalies />} />
      </Route>

      {/* Redirects */}
      <Route 
        path="/" 
        element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />} 
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
