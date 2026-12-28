import { useState } from 'react'
import { Icon } from '../components/Icon'
import { navigation, type PageId } from './navigation'

const setupSteps = ['Business details', 'Services and prices', 'Staff profiles', 'Commission rules', 'Payment methods', 'Tax settings']

export function App() {
  const [page, setPage] = useState<PageId>('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = (next: PageId) => { setPage(next); setMenuOpen(false) }
  const title = page === 'onboarding' ? 'Business setup' : navigation.find(item => item.id === page)?.label ?? 'Dashboard'

  return <div className="app-shell">
    {menuOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={`sidebar ${menuOpen ? 'is-open' : ''}`}>
      <div className="brand"><span className="brand-mark"><Icon name="spark" size={25} /></span><div><strong>StyleDesk</strong><small>Salon management</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation" className="nav-list">
        {navigation.map(item => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} aria-current={page === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}><Icon name={item.icon} /><span>{item.label}</span></button>)}
      </nav>
      <div className="sidebar-footer">StyleDesk <span>Foundation preview</span></div>
    </aside>
    <div className="main-area">
      <header className="topbar">
        <div className="header-title"><button className="menu-button" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Icon name="menu" /></button><span>{title}</span></div>
        <div className="workspace-pill"><Icon name="shop" size={17} /><span>Workspace preview</span></div>
      </header>
      <main className="content">
        {page === 'dashboard' ? <>
          <div className="eyebrow">BUSINESS WORKSPACE</div>
          <h1>Dashboard</h1>
          <p className="intro">Your salon’s daily overview starts here.</p>
          <section className="welcome-card">
            <div className="welcome-copy"><span className="badge"><Icon name="spark" size={15} /> Getting started</span>
              <h2>Set up your business</h2>
              <p>Prepare your workspace for services, staff and daily operations.</p>
              <button className="primary-button" onClick={() => navigate('onboarding')}>View setup checklist <Icon name="arrow" size={18} /></button>
            </div>
            <div className="welcome-art" aria-hidden="true"><div className="art-ring ring-one" /><div className="art-ring ring-two" /><div className="art-icon"><Icon name="shop" size={42} /></div></div>
          </section>
          <section className="overview"><div className="section-heading"><h2>Business overview</h2><span>Awaiting business setup</span></div>
            <div className="metric-grid">{['Today’s sales', 'Transactions', 'Expenses', 'Commissions'].map(label => <article className="metric" key={label}><span>{label}</span><strong>—</strong><small>No data yet</small></article>)}</div>
          </section>
        </> : page === 'onboarding' ? <>
          <div className="eyebrow">GETTING STARTED</div><h1>Business setup</h1>
          <p className="intro">These are the steps planned for your business workspace.</p>
          <div className="setup-list">{setupSteps.map((step, index) => <div className="setup-row" key={step}><span className="step-number">{index + 1}</span><strong>{step}</strong><span className="step-status">Planned</span></div>)}</div>
          <button className="secondary-button" onClick={() => navigate('dashboard')}>Back to dashboard</button>
        </> : <>
          <div className="eyebrow">BUSINESS WORKSPACE</div><h1>{title}</h1>
          <p className="intro">This area is planned for a later implementation phase.</p>
          <div className="empty-state"><Icon name={navigation.find(item => item.id === page)?.icon ?? 'grid'} size={32} /><h2>Coming in a future phase</h2><p>Business data and workflows are not connected in this preview.</p><button className="secondary-button" onClick={() => navigate('dashboard')}>Back to dashboard</button></div>
        </>}
      </main>
    </div>
  </div>
}
