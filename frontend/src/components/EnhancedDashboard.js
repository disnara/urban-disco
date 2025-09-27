import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { 
  FileText, PlusCircle, Users, Clock, Eye, Settings, 
  Share2, CheckCircle, AlertCircle, Edit, Trash2, Copy,
  Bell, BellOff, DollarSign, Shield, Zap, Mail
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from './AuthProvider';
import AuthModal from './AuthModal';

const EnhancedDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [myTOSDocuments, setMyTOSDocuments] = useState([]);
  const [signedAgreements, setSignedAgreements] = useState([]);
  const [userSettings, setUserSettings] = useState({
    notifications_enabled: true,
    email_notifications: true,
    discord_notifications: false,
    notification_types: ['signature_created']
  });
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('my-tos');
  const [isLoading, setIsLoading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Fetch user data when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchMyTOSDocuments();
      fetchSignedAgreements();
      fetchUserSettings();
      fetchNotifications();
    }
  }, [isAuthenticated, user]);

  const fetchMyTOSDocuments = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/tos?creator_id=${user.id}`);
      if (response.ok) {
        const documents = await response.json();
        setMyTOSDocuments(documents);
      }
    } catch (error) {
      console.error('Failed to fetch TOS documents:', error);
    }
  };

  const fetchSignedAgreements = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/dashboard/signed-agreements?signer_email=${user.email}`);
      if (response.ok) {
        const agreements = await response.json();
        setSignedAgreements(agreements);
      }
    } catch (error) {
      console.error('Failed to fetch signed agreements:', error);
    }
  };

  const fetchUserSettings = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/user/${user.id}/settings`);
      if (response.ok) {
        const settings = await response.json();
        setUserSettings(settings);
      }
    } catch (error) {
      console.error('Failed to fetch user settings:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/notifications/${user.id}`);
      if (response.ok) {
        const notifs = await response.json();
        setNotifications(notifs);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const updateUserSettings = async (newSettings) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/user/${user.id}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });

      if (response.ok) {
        const updated = await response.json();
        setUserSettings(updated);
        toast.success('Settings updated successfully');
      }
    } catch (error) {
      console.error('Failed to update settings:', error);
      toast.error('Failed to update settings');
    }
  };

  const handleDeleteTOS = async (id) => {
    if (!confirm('Are you sure you want to delete this TOS document?')) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/tos/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setMyTOSDocuments(prev => prev.filter(tos => tos.id !== id));
        toast.success('TOS document deleted successfully');
      }
    } catch (error) {
      toast.error('Failed to delete TOS document');
    } finally {
      setIsLoading(false);
    }
  };

  const copyShareLink = (id) => {
    const shareUrl = `${window.location.origin}/tos/${id}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Share link copied to clipboard');
  };

  const copySigningLink = (id) => {
    const signUrl = `${window.location.origin}/sign/${id}`;
    navigator.clipboard.writeText(signUrl);
    toast.success('Signing link copied to clipboard');
  };

  const getStatusBadge = (status, doc) => {
    switch (status) {
      case 'published':
        return <Badge variant="secondary"><CheckCircle size={12} /> Published</Badge>;
      case 'draft':
        return <Badge variant="outline"><Edit size={12} /> Draft</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const renderMyTOS = () => (
    <div className="tos-list">
      <div className="list-header">
        <div className="header-content">
          <h2 className="list-title">My TOS Documents</h2>
          <p className="list-description">
            Enhanced documents with payments, NFT certificates, and flexible verification
          </p>
        </div>
        <Button onClick={() => navigate('/create')} data-testid="create-new-tos-btn">
          <PlusCircle size={16} />
          Create Enhanced TOS
        </Button>
      </div>

      {myTOSDocuments.length === 0 ? (
        <Card className="empty-state">
          <CardContent className="empty-content">
            <FileText size={64} className="empty-icon" />
            <h3>No TOS Documents Yet</h3>
            <p>Create your first enhanced Terms of Service with Web3 features</p>
            <Button onClick={() => navigate('/create')} data-testid="create-first-tos-btn">
              <PlusCircle size={16} />
              Create Your First TOS
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="documents-grid">
          {myTOSDocuments.map((tos, index) => (
            <Card key={tos.id} className="document-card" data-testid={`tos-document-${index}`}>
              <CardHeader>
                <div className="card-header-content">
                  <div className="document-info">
                    <CardTitle className="document-title">{tos.title}</CardTitle>
                    <CardDescription>{tos.description}</CardDescription>
                  </div>
                </div>
                <div className="document-meta">
                  {getStatusBadge(tos.status, tos)}
                  <Badge variant="outline">
                    <Users size={12} />
                    {tos.signatures_count} signatures
                  </Badge>
                  {tos.total_revenue > 0 && (
                    <Badge variant="outline" className="revenue-badge">
                      <DollarSign size={12} />
                      {tos.total_revenue} {tos.payment_currency || 'ETH'}
                    </Badge>
                  )}
                  {tos.enable_nft_certificate && (
                    <Badge variant="outline" className="nft-badge">
                      <Zap size={12} />
                      NFT
                    </Badge>
                  )}
                  <Badge variant="outline">
                    <Clock size={12} />
                    {new Date(tos.created_at).toLocaleDateString()}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="verification-methods">
                  <span className="verification-label">Verification:</span>
                  <div className="methods">
                    {tos.verification_options?.map(method => (
                      <Badge key={method} variant="secondary" size="sm">
                        {method === 'wallet' && '🔗'}
                        {method === 'discord' && '💬'}
                        {method === 'twitter' && '🐦'}
                        {method === 'google' && '📧'}
                        {method}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="document-actions-list">
                  <Link to={`/tos/${tos.id}`}>
                    <Button variant="outline" size="sm" data-testid={`view-tos-${index}`}>
                      <Eye size={14} />
                      View
                    </Button>
                  </Link>
                  
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => copyShareLink(tos.id)}
                    data-testid={`share-tos-${index}`}
                  >
                    <Share2 size={14} />
                    Share
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => copySigningLink(tos.id)}
                    data-testid={`copy-signing-link-${index}`}
                  >
                    <Copy size={14} />
                    Sign Link
                  </Button>
                  
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={() => handleDeleteTOS(tos.id)}
                    disabled={isLoading}
                    data-testid={`delete-tos-${index}`}
                  >
                    <Trash2 size={14} />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  const renderNotifications = () => (
    <div className="notifications-list">
      <div className="list-header">
        <h2 className="list-title">Recent Notifications</h2>
      </div>

      {notifications.length === 0 ? (
        <Card className="empty-state">
          <CardContent className="empty-content">
            <Bell size={64} className="empty-icon" />
            <h3>No Notifications</h3>
            <p>You'll see notifications here when people sign your documents</p>
          </CardContent>
        </Card>
      ) : (
        <div className="notifications-grid">
          {notifications.map((notif, index) => (
            <Card key={notif.id} className="notification-card" data-testid={`notification-${index}`}>
              <CardContent>
                <div className="notification-content">
                  <div className="notification-info">
                    <h4>{notif.type === 'signature_created' ? 'New Signature' : notif.type}</h4>
                    <p>{notif.data?.tos_title} was signed by {notif.data?.signer_email}</p>
                    <span className="notification-time">
                      {new Date(notif.created_at).toLocaleString()}
                    </span>
                  </div>
                  {!notif.read && <div className="unread-indicator" />}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  const renderSettings = () => (
    <div className="settings-section">
      <div className="list-header">
        <h2 className="list-title">Notification Settings</h2>
        <p className="list-description">Customize how you receive notifications</p>
      </div>

      <Card className="settings-card">
        <CardHeader>
          <CardTitle>
            <Bell size={16} />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <Label>Enable Notifications</Label>
                <p className="setting-description">Receive notifications when people sign your documents</p>
              </div>
              <Switch
                checked={userSettings.notifications_enabled}
                onCheckedChange={(checked) => 
                  updateUserSettings({...userSettings, notifications_enabled: checked})
                }
                data-testid="notifications-enabled-switch"
              />
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <Label>Email Notifications</Label>
                <p className="setting-description">Send notifications to your email address</p>
              </div>
              <Switch
                checked={userSettings.email_notifications}
                onCheckedChange={(checked) => 
                  updateUserSettings({...userSettings, email_notifications: checked})
                }
                data-testid="email-notifications-switch"
              />
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <Label>Discord Notifications</Label>
                <p className="setting-description">Send notifications to Discord (if connected)</p>
              </div>
              <Switch
                checked={userSettings.discord_notifications}
                onCheckedChange={(checked) => 
                  updateUserSettings({...userSettings, discord_notifications: checked})
                }
                data-testid="discord-notifications-switch"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  if (!isAuthenticated) {
    return (
      <>
        <div className="dashboard-page">
          <div className="container">
            <div className="auth-required">
              <Card className="auth-card">
                <CardContent className="auth-content">
                  <AlertCircle size={64} className="auth-icon" />
                  <h2>Authentication Required</h2>
                  <p>Please sign in to access your dashboard and manage your TOS documents.</p>
                  <Button onClick={() => setShowAuthModal(true)} data-testid="sign-in-btn">
                    Sign In
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
        <AuthModal 
          isOpen={showAuthModal} 
          onClose={() => setShowAuthModal(false)}
        />
      </>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="page-header">
          <div className="header-content">
            <h1 className="page-title" data-testid="dashboard-title">
              <Settings className="title-icon" />
              Enhanced Dashboard
            </h1>
            <p className="page-description">
              Manage your TOS documents with Web3 features, payments, and notifications
            </p>
            {user && (
              <div className="user-info">
                <Badge variant="outline">
                  {user.username || user.email || `${user.wallet_address?.slice(0, 6)}...${user.wallet_address?.slice(-4)}`}
                </Badge>
              </div>
            )}
          </div>
        </div>

        <div className="dashboard-content">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="dashboard-tabs">
            <TabsList className="tabs-list">
              <TabsTrigger value="my-tos" data-testid="my-tos-tab">
                <FileText size={16} />
                My TOS ({myTOSDocuments.length})
              </TabsTrigger>
              <TabsTrigger value="signed" data-testid="signed-agreements-tab">
                <CheckCircle size={16} />
                Signed ({signedAgreements.length})
              </TabsTrigger>
              <TabsTrigger value="notifications" data-testid="notifications-tab">
                <Bell size={16} />
                Notifications ({notifications.filter(n => !n.read).length})
              </TabsTrigger>
              <TabsTrigger value="settings" data-testid="settings-tab">
                <Settings size={16} />
                Settings
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="my-tos" className="tab-content">
              {renderMyTOS()}
            </TabsContent>
            
            <TabsContent value="signed" className="tab-content">
              {/* Signed agreements content - similar to existing but enhanced */}
            </TabsContent>

            <TabsContent value="notifications" className="tab-content">
              {renderNotifications()}
            </TabsContent>
            
            <TabsContent value="settings" className="tab-content">
              {renderSettings()}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <style jsx>{`
        .dashboard-page {
          min-height: calc(100vh - 80px);
          padding: 2rem 0;
        }

        .auth-required {
          min-height: calc(100vh - 160px);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .auth-card {
          max-width: 400px;
          text-align: center;
        }

        .auth-content {
          padding: 3rem 2rem;
        }

        .auth-icon {
          color: var(--color-warning);
          margin-bottom: 1.5rem;
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .page-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .title-icon {
          color: var(--color-primary);
        }

        .page-description {
          color: var(--color-text-secondary);
          font-size: 1.125rem;
          margin-bottom: 1rem;
        }

        .user-info {
          margin-top: 0.5rem;
        }

        .list-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 2rem;
          gap: 2rem;
        }

        .list-title {
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .list-description {
          color: var(--color-text-secondary);
          line-height: 1.5;
        }

        .documents-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
          gap: 1.5rem;
        }

        .document-card {
          background: var(--color-surface-elevated);
          transition: all var(--transition-fast);
        }

        .document-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-lg);
        }

        .card-header-content {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 1rem;
        }

        .document-title {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .document-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .revenue-badge {
          background: rgba(34, 197, 94, 0.1);
          color: var(--color-success);
        }

        .nft-badge {
          background: rgba(168, 85, 247, 0.1);
          color: #a855f7;
        }

        .verification-methods {
          margin-bottom: 1rem;
          padding: 0.75rem;
          background: var(--color-surface);
          border-radius: 0.5rem;
          border: 1px solid var(--color-border);
        }

        .verification-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--color-text-secondary);
          margin-bottom: 0.5rem;
          display: block;
        }

        .methods {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .document-actions-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .notifications-grid {
          display: grid;
          gap: 1rem;
        }

        .notification-card {
          position: relative;
        }

        .notification-content {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
        }

        .notification-info {
          flex: 1;
        }

        .notification-info h4 {
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .notification-info p {
          color: var(--color-text-secondary);
          margin-bottom: 0.5rem;
        }

        .notification-time {
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }

        .unread-indicator {
          width: 8px;
          height: 8px;
          background: var(--color-primary);
          border-radius: 50%;
          position: absolute;
          top: 1rem;
          right: 1rem;
        }

        .settings-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .setting-item {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
        }

        .setting-info {
          flex: 1;
        }

        .setting-description {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          line-height: 1.4;
          margin-top: 0.25rem;
        }

        @media (max-width: 1024px) {
          .documents-grid {
            grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          }

          .list-header {
            flex-direction: column;
            gap: 1rem;
          }
        }

        @media (max-width: 768px) {
          .documents-grid {
            grid-template-columns: 1fr;
          }

          .document-actions-list {
            flex-direction: column;
          }

          .page-title {
            font-size: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default EnhancedDashboard;