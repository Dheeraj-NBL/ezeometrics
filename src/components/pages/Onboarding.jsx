import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Server, Plus, Check, X, Globe, Lock, Settings, Database, Trash2, Copy, Download, Upload, Zap, ArrowRight, Edit3, CheckCircle2 } from 'lucide-react';
import { useSession } from '../../context/SessionContext';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Card } from '../common/Card';
import { Modal } from '../common/Modal';

const URL_MODE_OPTIONS = [
  { value: 'gateway', label: 'Gateway Mode - Single URL with path prefixes' },
  { value: 'port', label: 'Port Mode - Each service on different port' },
];

export function Onboarding() {
  const navigate = useNavigate();
  const { sessions, activeSessionId, addSession, updateSession, deleteSession, switchSession, duplicateSession, exportSessions, importSessions } = useSession();

  const [isAddingNew, setIsAddingNew] = useState(sessions.length === 0);
  const [editingId, setEditingId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    baseUrl: '',
    secret: 'captainamerica',
    urlMode: 'gateway',
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      baseUrl: '',
      secret: 'captainamerica',
      urlMode: 'gateway',
    });
    setIsAddingNew(false);
    setEditingId(null);
  };

  const handleSave = () => {
    if (!formData.name.trim() || !formData.baseUrl.trim()) {
      alert('Please fill in Name and Base URL');
      return;
    }

    if (editingId) {
      // Update existing
      updateSession(editingId, formData);
    } else {
      // Add new
      addSession(formData);
    }

    resetForm();
  };

  const handleEdit = (session) => {
    setFormData({
      name: session.name,
      baseUrl: session.baseUrl,
      secret: session.secret,
      urlMode: session.urlMode,
    });
    setEditingId(session.id);
    setIsAddingNew(true);
  };

  const handleDelete = (sessionId) => {
    deleteSession(sessionId);
    setShowDeleteConfirm(null);
  };

  const handleDuplicate = (sessionId) => {
    duplicateSession(sessionId);
  };

  const handleConnect = (sessionId) => {
    switchSession(sessionId);
    navigate('/');
  };

  const handleExport = () => {
    const data = exportSessions();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `observability-sessions-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (importSessions(data)) {
          alert('Sessions imported successfully!');
        } else {
          alert('Invalid session data');
        }
      } catch (err) {
        alert('Failed to import: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset file input
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg-base)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{ maxWidth: '900px', width: '100%' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 64,
            height: 64,
            borderRadius: 16,
            backgroundColor: 'var(--accent-light)',
            marginBottom: 16,
          }}>
            <Server size={32} style={{ color: 'var(--accent)' }} />
          </div>
          <h1 style={{
            fontSize: 28,
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: 8,
          }}>
            Server Sessions
          </h1>
          <p style={{
            fontSize: 14,
            color: 'var(--text-muted)',
            maxWidth: 500,
            margin: '0 auto',
          }}>
            Manage multiple observability server connections. Add, edit, and switch between different environments.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: 12,
          marginBottom: 24,
          justifyContent: 'center',
          flexWrap: 'wrap',
        }}>
          {!isAddingNew && (
            <button
              onClick={() => setIsAddingNew(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                borderRadius: 10,
                border: 'none',
                backgroundColor: 'var(--accent)',
                color: '#fff',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Plus size={16} />
              Add New Session
            </button>
          )}
          
          {sessions.length > 0 && (
            <>
              <button
                onClick={handleExport}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 20px',
                  borderRadius: 10,
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-secondary)',
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Download size={16} />
                Export
              </button>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                borderRadius: 10,
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}>
                <Upload size={16} />
                Import
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  style={{ display: 'none' }}
                />
              </label>
            </>
          )}
        </div>

        {/* Add/Edit Form */}
        {isAddingNew && (
          <Card style={{ marginBottom: 24, padding: 24 }}>
            <h3 style={{
              fontSize: 18,
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginBottom: 16,
            }}>
              {editingId ? 'Edit Session' : 'Add New Session'}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Session Name */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: 6,
                }}>
                  <Server size={12} style={{ display: 'inline', marginRight: 6 }} />
                  Session Name *
                </label>
                <Input
                  value={formData.name}
                  onChange={e => handleInputChange('name', e.target.value)}
                  placeholder="e.g., Production, Staging, Dev"
                />
              </div>

              {/* Base URL */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: 6,
                }}>
                  <Globe size={12} style={{ display: 'inline', marginRight: 6 }} />
                  Base URL (API Gateway) *
                </label>
                <Input
                  value={formData.baseUrl}
                  onChange={e => handleInputChange('baseUrl', e.target.value)}
                  placeholder="https://172.16.0.33:9000"
                />
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  Use /api-gw to route through Vite proxy (avoids self-signed cert issues)
                </p>
              </div>

              {/* Secret */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: 6,
                }}>
                  <Lock size={12} style={{ display: 'inline', marginRight: 6 }} />
                  API Secret
                </label>
                <Input
                  value={formData.secret}
                  onChange={e => handleInputChange('secret', e.target.value)}
                  placeholder="captainamerica"
                  type="password"
                />
              </div>

              {/* URL Mode */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: 6,
                }}>
                  <Settings size={12} style={{ display: 'inline', marginRight: 6 }} />
                  URL Mode
                </label>
                <Select
                  value={formData.urlMode}
                  onChange={e => handleInputChange('urlMode', e.target.value)}
                  options={URL_MODE_OPTIONS}
                />
                <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                  {formData.urlMode === 'gateway' ? (
                    <div>
                      <strong>Gateway Mode:</strong> Single URL, service routed by path prefix
                      <div style={{ fontFamily: 'monospace', marginTop: 4 }}>
                        {formData.baseUrl || 'https://172.16.0.33:9000'}/users/logs
                      </div>
                    </div>
                  ) : (
                    <div>
                      <strong>Port Mode:</strong> Each service on its own port
                      <div style={{ fontFamily: 'monospace', marginTop: 4 }}>
                        {formData.baseUrl ? formData.baseUrl.replace(/:\d+/, ':3001') : 'https://172.16.0.33:3001'}/logs
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button
                  onClick={handleSave}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '10px 20px',
                    borderRadius: 10,
                    border: 'none',
                    backgroundColor: 'var(--accent)',
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Check size={16} />
                  {editingId ? 'Update' : 'Save'}
                </button>

                <button
                  onClick={resetForm}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '10px 20px',
                    borderRadius: 10,
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-secondary)',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <X size={16} />
                  Cancel
                </button>
              </div>
            </div>
          </Card>
        )}

        {/* Sessions List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sessions.map(session => (
            <Card
              key={session.id}
              style={{
                padding: 20,
                border: session.id === activeSessionId ? '2px solid var(--accent)' : undefined,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                {/* Session Info */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <h4 style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      margin: 0,
                    }}>
                      {session.name}
                    </h4>
                    {session.id === activeSessionId && (
                      <span style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 4,
                        backgroundColor: 'var(--accent-light)',
                        color: 'var(--accent)',
                      }}>
                        ACTIVE
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace', marginBottom: 4 }}>
                    <Globe size={12} style={{ display: 'inline', marginRight: 6 }} />
                    {session.baseUrl}
                  </div>

                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    <Database size={11} style={{ display: 'inline', marginRight: 6 }} />
                    Mode: <strong>{session.urlMode === 'gateway' ? 'Gateway' : 'Port'}</strong>
                    {' • '}
                    Services: <strong>{session.services?.length || 0}</strong>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {session.id !== activeSessionId && (
                    <button
                      onClick={() => handleConnect(session.id)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 8,
                        border: 'none',
                        backgroundColor: 'var(--accent)',
                        color: '#fff',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Connect
                    </button>
                  )}

                  <button
                    onClick={() => handleEdit(session)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-secondary)',
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDuplicate(session.id)}
                    title="Duplicate"
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    <Copy size={14} />
                  </button>

                  {sessions.length > 1 && (
                    <button
                      onClick={() => setShowDeleteConfirm(session.id)}
                      title="Delete"
                      style={{
                        padding: '8px 12px',
                        borderRadius: 8,
                        border: '1px solid rgba(239,68,68,0.3)',
                        backgroundColor: 'rgba(239,68,68,0.1)',
                        color: '#ef4444',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Navigate to Dashboard */}
        {sessions.length > 0 && !isAddingNew && (
          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <button
              onClick={() => navigate('/')}
              style={{
                padding: '12px 24px',
                borderRadius: 10,
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Go to Dashboard →
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <Modal
          isOpen={true}
          onClose={() => setShowDeleteConfirm(null)}
          title="Delete Session?"
        >
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
            Are you sure you want to delete this session? This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={() => handleDelete(showDeleteConfirm)}
              style={{
                flex: 1,
                padding: '10px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: '#ef4444',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Delete
            </button>
            <button
              onClick={() => setShowDeleteConfirm(null)}
              style={{
                flex: 1,
                padding: '10px',
                borderRadius: 8,
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
