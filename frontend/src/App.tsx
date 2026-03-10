import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { Home } from './pages/Home';
import { Generator } from './pages/Generator';
import { Results } from './pages/Results';

function Navbar() {
  const location = useLocation();

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(255, 255, 255, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border)',
      padding: '0 1.5rem',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{
        maxWidth: '1200px', margin: '0 auto',
        display: 'flex', alignItems: 'center',
        height: '60px', gap: '2rem',
      }}>
        {/* Logo */}
        <NavLink to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{
            width: '32px', height: '32px',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1rem', fontWeight: 800, color: '#fff',
            boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
          }}>⬡</div>
          <span style={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
            Prot<span style={{ color: 'var(--accent-primary)' }}>Composer</span>
          </span>
        </NavLink>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: '0.25rem', flex: 1 }}>
          {[
            { to: '/', label: 'Home', exact: true },
            { to: '/generator', label: 'Generator', exact: false },
            { to: '/results', label: 'Results', exact: false },
          ].map(({ to, label, exact }) => {
            const isActive = exact ? location.pathname === to : location.pathname.startsWith(to);
            return (
              <NavLink
                key={to}
                to={to}
                style={{
                  textDecoration: 'none',
                  padding: '0.4rem 0.875rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: isActive ? 'var(--bg-elevated)' : 'transparent',
                  transition: 'all 0.15s ease',
                }}
              >
                {label}
              </NavLink>
            );
          })}
        </div>

        {/* Right side status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.3rem 0.75rem',
            background: 'var(--bg-elevated)',
            borderRadius: '999px',
            border: '1px solid var(--border)',
          }}>
            <div style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: 'var(--accent-primary)',
              boxShadow: '0 0 8px var(--accent-primary)',
            }} />
            <span className="text-xs text-muted" style={{ fontWeight: 600 }}>CPU Mode</span>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/generator" element={<Generator />} />
          <Route path="/results" element={<Results />} />
        </Routes>
      </main>
    </div>
  );
}
