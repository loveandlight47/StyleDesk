import { useState, useSyncExternalStore } from 'react'
import { Icon } from '../components/Icon'
import { navigation, type PageId } from './navigation'
import { BusinessSetup } from '../features/onboarding/BusinessSetup'
import { createMemorySetupRepository } from '../features/onboarding/setupRepository'
import { SetupChecklist } from '../features/onboarding/SetupChecklist'
import { useDemoWorkspace } from '../features/operations/useDemoWorkspace'
import { Catalogue } from '../features/operations/Catalogue'
import { PointOfSale } from '../features/operations/PointOfSale'
import { SalesReport } from '../features/operations/Reports'
import { DashboardOverview } from '../features/operations/DashboardOverview'
import { useManagement } from '../features/management/useManagement'
import { ManagementPage } from '../features/management/ManagementPage'
import { BillingPreview } from '../features/billing/BillingPreview'
import { Commissions } from '../features/operations/Commissions'

export function App() {
  const [page, setPage] = useState<PageId>('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [setupRepository] = useState(createMemorySetupRepository)
  const setup = useSyncExternalStore(setupRepository.subscribe, setupRepository.getSnapshot, setupRepository.getSnapshot)
  const draft = setup.draft
  const workspace = useDemoWorkspace()
  const management = useManagement()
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
        <div className="workspace-pill"><Icon name="shop" size={17} /><span>Demo workspace</span></div>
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
              <button className="primary-button" onClick={() => navigate('onboarding')}>Prepare business details <Icon name="arrow" size={18} /></button>
            </div>
            <div className="welcome-art" aria-hidden="true"><div className="art-ring ring-one" /><div className="art-ring ring-two" /><div className="art-icon"><Icon name="shop" size={42} /></div></div>
          </section>
          <DashboardOverview workspace={workspace} management={management} />
        </> : page === 'onboarding' ? <>
            <BusinessSetup draft={draft} reviewed={setup.reviewed}
              onChange={next => setupRepository.update(s => ({ ...s, draft: next, reviewed: false, trialPreviewStartedAt: null }))}
              onConfirm={() => setupRepository.update(s => ({ ...s, reviewed: true }))}
              onBack={() => navigate('dashboard')} />
            <SetupChecklist snapshot={setup} repository={setupRepository} workspace={workspace} navigate={navigate} />
          </>
          : page === 'services' || page === 'staff' ? <Catalogue key={page} workspace={workspace} kind={page} />
          : page === 'pos' ? <PointOfSale workspace={workspace} management={management} defaultTaxBps={setup.taxBps ?? 0} />
          : page === 'commissions' ? <Commissions workspace={workspace} />
          : page === 'reports' || page === 'history' ? <SalesReport key={page} workspace={workspace} expenses={management.expenses} management={management} history={page === 'history'} />
          : page === 'customers' || page === 'inventory' || page === 'expenses' || page === 'appointments' || page === 'branches'
            ? <ManagementPage key={page} kind={page} data={management} services={workspace.services} staff={workspace.staff} />
          : page === 'billing' ? <BillingPreview />
          : page === 'settings' ? <>
            <div className="eyebrow">DEMO WORKSPACE</div><h1>Settings</h1>
            <p className="intro">Manage the business setup preview and locations.</p>
            <section className="setup-panel"><h2>Business details</h2>
              <p className="preview-note">{draft.businessName || 'No business draft yet.'}</p>
              <button className="secondary-button" onClick={() => navigate('onboarding')}>Edit business draft</button>
              <button className="secondary-button" onClick={() => navigate('branches')}>View branches</button>
            </section>
          </> : <>
          <div className="eyebrow">BUSINESS WORKSPACE</div><h1>{title}</h1>
          <p className="intro">This area is planned for a later implementation phase.</p>
          <div className="empty-state"><Icon name={navigation.find(item => item.id === page)?.icon ?? 'grid'} size={32} /><h2>Coming in a future phase</h2><p>Business data and workflows are not connected in this preview.</p><button className="secondary-button" onClick={() => navigate('dashboard')}>Back to dashboard</button></div>
        </>}
      </main>
    </div>
  </div>
}
