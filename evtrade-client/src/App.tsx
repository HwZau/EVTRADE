import { Routes, Route } from 'react-router-dom';
import { Navbar, Footer } from './components/layout';
import {
  // General pages
  Home,
  // Listing pages
  Listings,
  CompareDetail,
  ListingDetail,
  PostListing,
  // Admin pages
  Dashboard as AdminDashboard,
  Moderation
  ,
  // Auth pages
  Login,
  Register,
  // Checkout
  Checkout,
  // Favorites
  Favorites,
  // Notifications
  Notifications,
  // Account
  Transactions
} from './pages';

import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import SearchPage from './pages/listings/SearchPage';

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 text-gray-900 font-sans">
        <Navbar />
        <main className="container mx-auto py-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/listings" element={<Listings />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/listings/compare" element={<CompareDetail />} />
            <Route path="/listings/:id" element={<ListingDetail />} />
            <Route path="/post" element={<ProtectedRoute><PostListing /></ProtectedRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/checkout/:id" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
            <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
            <Route path="/transactions" element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/moderation" element={<ProtectedRoute><Moderation /></ProtectedRoute>} />
          </Routes>
        </main>
        <Footer />
    </div>
    </AuthProvider>
  );
}
