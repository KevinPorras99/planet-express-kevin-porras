import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/clerk-react'
import { AppProvider, useAppContext } from './contexts/AppContext'
import Layout from './components/Layout'
import { RocketIcon } from './components/Icons'

// Pages
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import NewShipment from './pages/NewShipment'
import MyShipments from './pages/MyShipments'
import AgentPanel from './pages/AgentPanel'
import AllShipments from './pages/AllShipments'
import UsersAdmin from './pages/UsersAdmin'

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center animate-pulse">
        <div className="text-4xl mb-4"><RocketIcon className="w-12 h-12 mx-auto text-pe-light" /></div>
        <p className="font-mono text-pe-muted text-sm">
          Syncing with Planet Express HQ...
        </p>
      </div>
    </div>
  )
}

function HomeRedirect() {
  const { dbUser, loading, isAdmin, isAgent } = useAppContext()

  if (loading) return <LoadingScreen />
  if (!dbUser) return <LoadingScreen />

  if (isAdmin || isAgent) return <Navigate to="/dashboard" replace />
  return <Navigate to="/my-shipments" replace />
}

// Auth route guards
function AdminRoute({ children }) {
  const { loading, isAdmin } = useAppContext()
  if (loading) return <LoadingScreen />
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

function AgentOrAdminRoute({ children }) {
  const { loading, isAdmin, isAgent } = useAppContext()
  if (loading) return <LoadingScreen />
  if (!isAdmin && !isAgent) return <Navigate to="/" replace />
  return children
}

function CustomerRoute({ children }) {
  const { loading, isCustomer, isAdmin } = useAppContext()
  if (loading) return <LoadingScreen />
  if (!isCustomer && !isAdmin) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  return (
    <>
      {/* Clerk Header */}
      <header className="p-4 flex justify-end gap-4 border-b">
        <SignedOut>
          <SignInButton />
          <SignUpButton />
        </SignedOut>

        <SignedIn>
          <UserButton afterSignOutUrl="/" />
        </SignedIn>
      </header>

      <Routes>
        <Route
          path="/"
          element={
            <>
              <SignedOut>
                <LandingPage />
              </SignedOut>
              <SignedIn>
                <HomeRedirect />
              </SignedIn>
            </>
          }
        />

        <Route
          path="/dashboard"
          element={
            <SignedIn>
              <AgentOrAdminRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </AgentOrAdminRoute>
            </SignedIn>
          }
        />

        <Route
          path="/agent"
          element={
            <SignedIn>
              <AgentOrAdminRoute>
                <Layout>
                  <AgentPanel />
                </Layout>
              </AgentOrAdminRoute>
            </SignedIn>
          }
        />

        <Route
          path="/shipments"
          element={
            <SignedIn>
              <AgentOrAdminRoute>
                <Layout>
                  <AllShipments />
                </Layout>
              </AgentOrAdminRoute>
            </SignedIn>
          }
        />

        <Route
          path="/users"
          element={
            <SignedIn>
              <AdminRoute>
                <Layout>
                  <UsersAdmin />
                </Layout>
              </AdminRoute>
            </SignedIn>
          }
        />

        <Route
          path="/my-shipments"
          element={
            <SignedIn>
              <CustomerRoute>
                <Layout>
                  <MyShipments />
                </Layout>
              </CustomerRoute>
            </SignedIn>
          }
        />

        <Route
          path="/new-shipment"
          element={
            <SignedIn>
              <CustomerRoute>
                <Layout>
                  <NewShipment />
                </Layout>
              </CustomerRoute>
            </SignedIn>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  )
}