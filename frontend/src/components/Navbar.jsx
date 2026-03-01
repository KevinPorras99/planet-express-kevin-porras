import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useClerk } from '@clerk/clerk-react'
import { useAppContext } from '../contexts/AppContext'
import { ChartIcon, PackageIcon, PlusIcon, UsersIcon, GearIcon } from './Icons'

const NAV_LINKS = {
  admin: [
    { to: '/dashboard', label: 'Dashboard', icon: <ChartIcon className="w-4 h-4" /> },
    { to: '/shipments', label: 'All Shipments', icon: <PackageIcon className="w-4 h-4" /> },
    // admins can also act as customers when needed
    { to: '/my-shipments', label: 'My Shipments', icon: <PackageIcon className="w-4 h-4" /> },
    { to: '/new-shipment', label: 'New Shipment', icon: <PlusIcon className="w-4 h-4" /> },
    { to: '/users', label: 'Users', icon: <UsersIcon className="w-4 h-4" /> },
  ],
  agent: [
    { to: '/dashboard', label: 'Dashboard', icon: <ChartIcon className="w-4 h-4" /> },
    { to: '/agent', label: 'Processing Panel', icon: <GearIcon className="w-4 h-4" /> },
  ],
  customer: [
    { to: '/my-shipments', label: 'My Shipments', icon: <PackageIcon className="w-4 h-4" /> },
    { to: '/new-shipment', label: 'New Shipment', icon: <PlusIcon className="w-4 h-4" /> },
  ],
}

export default function Navbar() {
  const { dbUser, isAdmin, isAgent } = useAppContext()
  const { signOut } = useClerk()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const role = dbUser?.role || 'customer'
  const links = NAV_LINKS[role] || NAV_LINKS.customer

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const roleColor = {
    admin: 'text-pe-yellow',
    agent: 'text-blue-400',
    customer: 'text-pe-green-light',
  }[role] || 'text-pe-muted'

  return (
    <nav className="bg-pe-dark-2 border-b border-pe-dark-3 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-3 shrink-0">
            <img 
              src="/planet-express-logo-removebg.png" 
              alt="Planet Express Logo"
              className="w-9 h-9 rounded-full object-cover"
            />
            <div className="hidden sm:block">
              <p className="font-display font-700 text-pe-light text-sm leading-tight">PLANET EXPRESS</p>
              <p className="font-mono text-pe-muted text-xs">Shipping Tracker</p>
            </div>
          </NavLink>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-body transition-colors ${
                    isActive
                      ? 'text-pe-green bg-pe-green/10'
                      : 'text-pe-muted hover:text-pe-light hover:bg-pe-dark-3'
                  }`
                }
              >
                <span>{link.icon}</span>
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* User + sign out */}
          <div className="hidden md:flex items-center gap-3">
            {dbUser && (
              <div className="text-right">
                <p className="text-pe-light text-sm font-medium">{dbUser.full_name}</p>
                <p className={`text-xs font-mono uppercase ${roleColor}`}>{dbUser.role}</p>
              </div>
            )}
            <button onClick={handleSignOut} className="btn-secondary text-sm !py-2 !px-4">
              Sign Out
            </button>
          </div>

          {/* Hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-pe-muted hover:text-pe-light hover:bg-pe-dark-3 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <div className={`w-5 h-0.5 bg-current mb-1 transition-all ${menuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
            <div className={`w-5 h-0.5 bg-current mb-1 transition-all ${menuOpen ? 'opacity-0' : ''}`} />
            <div className={`w-5 h-0.5 bg-current transition-all ${menuOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden py-3 border-t border-pe-dark-3 animate-fade-in">
            {dbUser && (
              <div className="px-3 py-2 mb-2 border-b border-pe-dark-3">
                <p className="text-pe-light text-sm font-medium">{dbUser.full_name}</p>
                <p className={`text-xs font-mono uppercase ${roleColor}`}>{dbUser.role}</p>
              </div>
            )}
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-3 rounded-lg text-sm mb-1 transition-colors ${
                    isActive
                      ? 'text-pe-green bg-pe-green/10'
                      : 'text-pe-muted hover:text-pe-light hover:bg-pe-dark-3'
                  }`
                }
              >
                <span>{link.icon}</span>
                {link.label}
              </NavLink>
            ))}
            <button
              onClick={handleSignOut}
              className="w-full text-left flex items-center gap-2 px-3 py-3 rounded-lg text-pe-muted hover:text-pe-light hover:bg-pe-dark-3 text-sm transition-colors mt-2 border-t border-pe-dark-3"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}
