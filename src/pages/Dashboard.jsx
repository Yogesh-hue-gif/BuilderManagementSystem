import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import './Dashboard.css'

// SVGs
function IconLayout() {
  return (
    <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <line x1="9" y1="3" x2="9" y2="21" />
      <line x1="3" y1="9" x2="21" y2="9" />
    </svg>
  )
}

function IconAgents() {
  return (
    <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function IconBriefcase() {
  return (
    <svg className="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  )
}

function IconLocation() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="card-meta-icon">
      <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="card-meta-icon">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  )
}

function IconPhone() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="card-meta-icon">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  )
}

function IconPlus() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '18px', height: '18px' }}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

function IconEdit() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="action-icon">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function IconTrash() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="action-icon">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  )
}

export default function Dashboard() {
  const { user, builderProfile, signOut } = useAuth()
  const navigate = useNavigate()

  // Tabs: 'overview' | 'layouts' | 'agents'
  const [activeTab, setActiveTab] = useState('overview')

  // Lists
  const [layouts, setLayouts] = useState([])
  const [agents, setAgents] = useState([])
  const [loadingData, setLoadingData] = useState(false)

  // Modals state
  const [layoutModal, setLayoutModal] = useState({ open: false, mode: 'add', data: null })
  const [agentModal, setAgentModal] = useState({ open: false, mode: 'add', data: null })

  // Lightbox state
  const [selectedImage, setSelectedImage] = useState(null)

  // Form states
  const [layoutForm, setLayoutForm] = useState({ name: '', description: '', location: '', status: 'Planning', image_url: '' })
  const [agentForm, setAgentForm] = useState({ name: '', email: '', phone: '', commission_rate: 0, status: 'Active' })
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Builder'

  const avatarUrl =
    user?.user_metadata?.avatar_url || user?.user_metadata?.picture

  // Fetch functions
  const fetchLayouts = async () => {
    try {
      const { data, error } = await supabase
        .from('layouts')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      setLayouts(data || [])
    } catch (err) {
      console.error('Error fetching layouts:', err.message)
    }
  }

  const fetchAgents = async () => {
    try {
      const { data, error } = await supabase
        .from('agents')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      setAgents(data || [])
    } catch (err) {
      console.error('Error fetching agents:', err.message)
    }
  }

  useEffect(() => {
    if (user && builderProfile) {
      setLoadingData(true)
      Promise.all([fetchLayouts(), fetchAgents()]).finally(() => {
        setLoadingData(false)
      })
    }
  }, [user, builderProfile])

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  // Layout Actions
  const openAddLayout = () => {
    setLayoutForm({ name: '', description: '', location: '', status: 'Planning', image_url: '' })
    setFormError(null)
    setLayoutModal({ open: true, mode: 'add', data: null })
  }

  const openEditLayout = (layout) => {
    setLayoutForm({
      name: layout.name,
      description: layout.description || '',
      location: layout.location || '',
      status: layout.status || 'Planning',
      image_url: layout.image_url || '',
    })
    setFormError(null)
    setLayoutModal({ open: true, mode: 'edit', data: layout })
  }

  const handleLayoutSubmit = async (e) => {
    e.preventDefault()
    if (!layoutForm.name.trim()) {
      setFormError('Layout Name is required')
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      if (layoutModal.mode === 'add') {
        const { error } = await supabase
          .from('layouts')
          .insert([{ ...layoutForm, builder_id: builderProfile.id }])
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('layouts')
          .update(layoutForm)
          .eq('id', layoutModal.data.id)
        if (error) throw error
      }
      setLayoutModal({ open: false, mode: 'add', data: null })
      fetchLayouts()
    } catch (err) {
      setFormError(err.message || 'Failed to save layout')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteLayout = async (id) => {
    if (!window.confirm('Are you sure you want to delete this layout?')) return
    try {
      const { error } = await supabase.from('layouts').delete().eq('id', id)
      if (error) throw error
      fetchLayouts()
    } catch (err) {
      alert('Error deleting layout: ' + err.message)
    }
  }

  // Agent Actions
  const openAddAgent = () => {
    setAgentForm({ name: '', email: '', phone: '', commission_rate: 0, status: 'Active' })
    setFormError(null)
    setAgentModal({ open: true, mode: 'add', data: null })
  }

  const openEditAgent = (agent) => {
    setAgentForm({
      name: agent.name,
      email: agent.email,
      phone: agent.phone || '',
      commission_rate: agent.commission_rate || 0,
      status: agent.status || 'Active',
    })
    setFormError(null)
    setAgentModal({ open: true, mode: 'edit', data: agent })
  }

  const handleAgentSubmit = async (e) => {
    e.preventDefault()
    if (!agentForm.name.trim()) {
      setFormError('Agent Name is required')
      return
    }
    if (!agentForm.email.trim()) {
      setFormError('Agent Email is required')
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      if (agentModal.mode === 'add') {
        const { error } = await supabase
          .from('agents')
          .insert([{ ...agentForm, builder_id: builderProfile.id }])
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('agents')
          .update(agentForm)
          .eq('id', agentModal.data.id)
        if (error) throw error
      }
      setAgentModal({ open: false, mode: 'add', data: null })
      fetchAgents()
    } catch (err) {
      setFormError(err.message || 'Failed to save agent')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteAgent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this agent?')) return
    try {
      const { error } = await supabase.from('agents').delete().eq('id', id)
      if (error) throw error
      fetchAgents()
    } catch (err) {
      alert('Error deleting agent: ' + err.message)
    }
  }

  return (
    <div className="dashboard-page">
      {/* Header */}
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <span className="dashboard-logo" aria-hidden="true">BMS</span>
          <span className="dashboard-title">Builder Management System</span>
        </div>
        <div className="header-actions">
          <div className="header-profile">
            {avatarUrl ? (
              <img src={avatarUrl} alt="" className="header-avatar" referrerPolicy="no-referrer" />
            ) : (
              <div className="header-avatar header-avatar--fallback" aria-hidden="true">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="header-username">{builderProfile?.company_name}</span>
          </div>
          <button type="button" className="logout-button" onClick={handleSignOut}>
            Logout
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="dashboard-container">
        {/* Navigation Sidebar */}
        <aside className="dashboard-sidebar">
          <nav className="sidebar-nav">
            <button
              type="button"
              className={`nav-item ${activeTab === 'overview' ? 'nav-item--active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <IconBriefcase />
              Overview
            </button>
            <button
              type="button"
              className={`nav-item ${activeTab === 'layouts' ? 'nav-item--active' : ''}`}
              onClick={() => setActiveTab('layouts')}
            >
              <IconLayout />
              Manage Layouts
            </button>
            <button
              type="button"
              className={`nav-item ${activeTab === 'agents' ? 'nav-item--active' : ''}`}
              onClick={() => setActiveTab('agents')}
            >
              <IconAgents />
              Manage Agents
            </button>
          </nav>
        </aside>

        {/* Content Panel */}
        <main className="dashboard-content">
          {loadingData && (
            <div className="content-loading">
              <div className="auth-spinner" aria-hidden="true" />
              <p>Fetching your data...</p>
            </div>
          )}

          {!loadingData && activeTab === 'overview' && (
            <div className="panel overview-panel">
              <div className="panel-header">
                <h1>Workspace Overview</h1>
                <p>Welcome back! Here's a snapshot of your construction project portfolio.</p>
              </div>

              {/* Stats Grid */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-value">{layouts.length}</div>
                  <div className="stat-label">Total Layouts</div>
                  <div className="stat-trend">Manage blueprints & lots</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{agents.length}</div>
                  <div className="stat-label">Total Agents</div>
                  <div className="stat-trend">Sales representatives</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">
                    {layouts.filter(l => l.status === 'Ongoing').length}
                  </div>
                  <div className="stat-label">Ongoing Projects</div>
                  <div className="stat-trend">Currently under construction</div>
                </div>
              </div>

              {/* Builder Info */}
              <div className="overview-details">
                <h2>Builder Information</h2>
                <div className="details-grid">
                  <div className="detail-item">
                    <span className="detail-label">Company Name</span>
                    <span className="detail-value">{builderProfile?.company_name}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Registered Phone</span>
                    <span className="detail-value">{builderProfile?.phone_number || 'Not provided'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Auth Email</span>
                    <span className="detail-value">{user?.email}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Registered Date</span>
                    <span className="detail-value">
                      {builderProfile?.created_at
                        ? new Date(builderProfile.created_at).toLocaleDateString()
                        : 'Recently'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!loadingData && activeTab === 'layouts' && (
            <div className="panel layouts-panel">
              <div className="panel-header-actionable">
                <div>
                  <h1>Layout Projects</h1>
                  <p>Create, update, and manage your property layouts and blueprints.</p>
                </div>
                <button type="button" className="btn-primary" onClick={openAddLayout}>
                  <IconPlus /> Add Layout
                </button>
              </div>

              {layouts.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📁</div>
                  <h3>No Layouts Added</h3>
                  <p>Get started by creating your first property layout project.</p>
                  <button type="button" className="btn-primary" onClick={openAddLayout}>
                    Create Layout
                  </button>
                </div>
              ) : (
                <div className="layouts-grid">
                  {layouts.map((layout) => (
                    <div className="layout-card" key={layout.id}>
                      <div className="layout-image-container">
                        {layout.image_url ? (
                          <img
                            src={layout.image_url}
                            alt={layout.name}
                            className="layout-image"
                            onClick={() => setSelectedImage(layout.image_url)}
                            style={{ cursor: 'pointer' }}
                          />
                        ) : (
                          <div className="layout-image-placeholder">
                            <span>🏗️</span>
                          </div>
                        )}
                        <span className={`status-badge status-badge--${layout.status.toLowerCase()}`}>
                          {layout.status}
                        </span>
                      </div>

                      <div className="layout-info">
                        <h3>{layout.name}</h3>
                        <p className="layout-description">{layout.description || 'No description provided.'}</p>
                        
                        {layout.location && (
                          <div className="card-meta">
                            <IconLocation />
                            <span>{layout.location}</span>
                          </div>
                        )}

                        <div className="card-actions">
                          <button
                            type="button"
                            className="btn-icon"
                            title="Edit"
                            onClick={() => openEditLayout(layout)}
                          >
                            <IconEdit />
                          </button>
                          <button
                            type="button"
                            className="btn-icon btn-icon--danger"
                            title="Delete"
                            onClick={() => handleDeleteLayout(layout.id)}
                          >
                            <IconTrash />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!loadingData && activeTab === 'agents' && (
            <div className="panel agents-panel">
              <div className="panel-header-actionable">
                <div>
                  <h1>Sales Agents</h1>
                  <p>Register agents and manage their commissions and status.</p>
                </div>
                <button type="button" className="btn-primary" onClick={openAddAgent}>
                  <IconPlus /> Add Agent
                </button>
              </div>

              {agents.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">👤</div>
                  <h3>No Agents Found</h3>
                  <p>Add sales agents to associate them with layout developments.</p>
                  <button type="button" className="btn-primary" onClick={openAddAgent}>
                    Register Agent
                  </button>
                </div>
              ) : (
                <div className="agents-grid">
                  {agents.map((agent) => (
                    <div className="agent-card" key={agent.id}>
                      <div className="agent-profile">
                        <div className="agent-avatar" aria-hidden="true">
                          {agent.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="agent-meta">
                          <h3>{agent.name}</h3>
                          <span className={`agent-badge agent-badge--${agent.status.toLowerCase()}`}>
                            {agent.status}
                          </span>
                        </div>
                      </div>

                      <div className="agent-details">
                        <div className="card-meta">
                          <IconMail />
                          <span title={agent.email}>{agent.email}</span>
                        </div>
                        {agent.phone && (
                          <div className="card-meta">
                            <IconPhone />
                            <span>{agent.phone}</span>
                          </div>
                        )}
                        <div className="agent-commission">
                          <strong>{agent.commission_rate}%</strong> commission rate
                        </div>
                      </div>

                      <div className="card-actions card-actions--border">
                        <button
                          type="button"
                          className="btn-icon"
                          title="Edit"
                          onClick={() => openEditAgent(agent)}
                        >
                          <IconEdit />
                        </button>
                        <button
                          type="button"
                          className="btn-icon btn-icon--danger"
                          title="Delete"
                          onClick={() => handleDeleteAgent(agent.id)}
                        >
                          <IconTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Layout Modal */}
      {layoutModal.open && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{layoutModal.mode === 'add' ? 'Add Layout' : 'Edit Layout'}</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setLayoutModal({ open: false, mode: 'add', data: null })}
              >
                ✕
              </button>
            </div>

            {formError && <div className="form-error">{formError}</div>}

            <form onSubmit={handleLayoutSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="layoutName">Layout/Project Name *</label>
                <input
                  type="text"
                  id="layoutName"
                  value={layoutForm.name}
                  onChange={(e) => setLayoutForm({ ...layoutForm, name: e.target.value })}
                  placeholder="e.g. Oakridge Phase 1"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="layoutDescription">Description</label>
                <textarea
                  id="layoutDescription"
                  rows="3"
                  value={layoutForm.description}
                  onChange={(e) => setLayoutForm({ ...layoutForm, description: e.target.value })}
                  placeholder="Details about dimensions, lots, availability..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="layoutLocation">Location</label>
                <input
                  type="text"
                  id="layoutLocation"
                  value={layoutForm.location}
                  onChange={(e) => setLayoutForm({ ...layoutForm, location: e.target.value })}
                  placeholder="e.g. North Sector, Lot 14-22"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="layoutStatus">Status</label>
                  <select
                    id="layoutStatus"
                    value={layoutForm.status}
                    onChange={(e) => setLayoutForm({ ...layoutForm, status: e.target.value })}
                  >
                    <option value="Planning">Planning</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="layoutImage">Image URL</label>
                  <input
                    type="url"
                    id="layoutImage"
                    value={layoutForm.image_url}
                    onChange={(e) => setLayoutForm({ ...layoutForm, image_url: e.target.value })}
                    placeholder="https://example.com/blueprint.jpg"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={submitting}
                  onClick={() => setLayoutModal({ open: false, mode: 'add', data: null })}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Layout'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Agent Modal */}
      {agentModal.open && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{agentModal.mode === 'add' ? 'Add Agent' : 'Edit Agent'}</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setAgentModal({ open: false, mode: 'add', data: null })}
              >
                ✕
              </button>
            </div>

            {formError && <div className="form-error">{formError}</div>}

            <form onSubmit={handleAgentSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="agentName">Agent Name *</label>
                <input
                  type="text"
                  id="agentName"
                  value={agentForm.name}
                  onChange={(e) => setAgentForm({ ...agentForm, name: e.target.value })}
                  placeholder="e.g. John Doe"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="agentEmail">Email *</label>
                <input
                  type="email"
                  id="agentEmail"
                  value={agentForm.email}
                  onChange={(e) => setAgentForm({ ...agentForm, email: e.target.value })}
                  placeholder="e.g. john@company.com"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="agentPhone">Phone</label>
                  <input
                    type="tel"
                    id="agentPhone"
                    value={agentForm.phone}
                    onChange={(e) => setAgentForm({ ...agentForm, phone: e.target.value })}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="agentComm">Commission Rate (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    id="agentComm"
                    value={agentForm.commission_rate}
                    onChange={(e) => setAgentForm({ ...agentForm, commission_rate: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="agentStatus">Status</label>
                <select
                  id="agentStatus"
                  value={agentForm.status}
                  onChange={(e) => setAgentForm({ ...agentForm, status: e.target.value })}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={submitting}
                  onClick={() => setAgentModal({ open: false, mode: 'add', data: null })}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Agent'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="lightbox-overlay"
          onClick={() => setSelectedImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setSelectedImage(null)}
              aria-label="Close lightbox"
            >
              ✕
            </button>
            <img
              src={selectedImage}
              alt="Layout project preview"
              className="lightbox-image"
            />
          </div>
        </div>
      )}
    </div>
  )
}
