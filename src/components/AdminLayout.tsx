import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import isoLogo from '../assets/IsoLogo.png'
import './AdminLayout.css'

const NAV = [
  { label: 'Vinos', to: '/admin/vinos', icon: '🍷' },
]

export default function AdminLayout() {
  const { admin, logout } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <div className="admin-layout">
      {/* Overlay mobile */}
      {open && (
        <div className="admin-overlay" onClick={() => setOpen(false)} aria-hidden="true" />
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar${open ? ' admin-sidebar--open' : ''}`}>
        <div className="admin-sidebar__brand">
          <img src={isoLogo} alt="Aroma" className="admin-sidebar__iso" />
          <span>Aroma</span>
        </div>

        <nav className="admin-sidebar__nav">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `admin-sidebar__link${isActive ? ' admin-sidebar__link--active' : ''}`
              }
              onClick={() => setOpen(false)}
            >
              <span className="admin-sidebar__icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          <span className="admin-sidebar__email">{admin?.email}</span>
          <button className="admin-sidebar__logout" onClick={logout}>
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Contenido */}
      <div className="admin-body">
        {/* Topbar mobile */}
        <header className="admin-topbar">
          <button
            className="admin-topbar__hamburger"
            onClick={() => setOpen((o) => !o)}
            aria-label="Abrir menú"
          >
            <span /><span /><span />
          </button>
          <img src={isoLogo} alt="Aroma" className="admin-topbar__logo" />
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
