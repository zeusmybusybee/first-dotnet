import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import PublicPage from '@/app/PublicPage'
import { AuthProvider } from '@/features/admin/AuthContext'
import { RequireAdmin } from '@/features/admin/RequireAdmin'
import { AdminLayout } from '@/features/admin/components/AdminLayout'
import { LoginPage } from '@/features/admin/pages/LoginPage'
import { DashboardPage } from '@/features/admin/pages/DashboardPage'
import { BookingsPage } from '@/features/admin/pages/BookingsPage'
import { ProductsPage } from '@/features/admin/pages/ProductsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicPage />} />

        {/* AuthProvider only wraps /admin, so public visitors never call /api/auth/me */}
        <Route path="/admin" element={<AuthProvider><Outlet /></AuthProvider>}>
          <Route path="login" element={<LoginPage />} />
          <Route element={<RequireAdmin />}>
            <Route element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="products" element={<ProductsPage />}/>
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}