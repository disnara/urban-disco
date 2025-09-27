import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { 
  FileText, 
  PlusCircle, 
  Users, 
  Clock, 
  Eye,
  Settings,
  Share2,
  CheckCircle,
  AlertCircle,
  MoreHorizontal,
  Edit,
  Trash2,
  Copy,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';

const Dashboard = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  
  // Mock data - in real app, this would be fetched from backend
  const [myTOSDocuments, setMyTOSDocuments] = useState([
    {
      id: '1',
      title: 'Terms of Service for MyApp',
      description: 'Digital agreement for using MyApp services',
      createdAt: '2024-01-15T10:30:00Z',
      isPublic: true,
      signatures: 5,
      status: 'published'
    },
    {
      id: '2', 
      title: 'Privacy Policy Agreement',
      description: 'Data handling and privacy terms',
      createdAt: '2024-01-10T14:22:00Z',
      isPublic: false,
      signatures: 12,
      status: 'published'
    },
    {
      id: '3',
      title: 'User Agreement Draft',
      description: 'Work in progress user agreement',
      createdAt: '2024-01-18T09:15:00Z',
      isPublic: false,
      signatures: 0,
      status: 'draft'
    }
  ]);

  const [signedAgreements, setSignedAgreements] = useState([
    {
      id: '1',
      title: 'Community Guidelines',
      createdBy: 'community@example.com',
      signedAt: '2024-01-16T14:22:00Z',
      verificationHash: 'abc123456789',
      status: 'signed'
    },
    {
      id: '2',
      title: 'Developer Terms',
      createdBy: 'dev@company.com', 
      signedAt: '2024-01-14T11:30:00Z',
      verificationHash: 'def987654321',
      status: 'signed'
    }
  ]);

  const [activeTab, setActiveTab] = useState('my-tos');
  const [isLoading, setIsLoading] = useState(false);

  const handleDeleteTOS = async (id) => {
    if (!confirm('Are you sure you want to delete this TOS document?')) return;
    
    setIsLoading(true);
    try {
      // Mock deletion - in real app, this would call backend
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMyTOSDocuments(prev => prev.filter(tos => tos.id !== id));
      toast.success('TOS document deleted successfully');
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

  const getStatusBadge = (status) => {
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
            Terms of Service documents you've created and shared
          </p>
        </div>
        <Button onClick={() => navigate('/create')} data-testid="create-new-tos-btn">
          <PlusCircle size={16} />
          Create New TOS
        </Button>
      </div>

      {myTOSDocuments.length === 0 ? (
        <Card className="empty-state">
          <CardContent className="empty-content">
            <FileText size={64} className="empty-icon" />
            <h3>No TOS Documents Yet</h3>
            <p>Create your first Terms of Service document to get started</p>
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
                  <div className="document-actions">
                    <Button variant="ghost" size="sm" data-testid={`tos-actions-${index}`}>
                      <MoreHorizontal size={16} />
                    </Button>
                  </div>
                </div>
                <div className="document-meta">
                  {getStatusBadge(tos.status)}
                  <Badge variant="outline">
                    <Users size={12} />
                    {tos.signatures} signatures
                  </Badge>
                  <Badge variant="outline">
                    <Clock size={12} />
                    {new Date(tos.createdAt).toLocaleDateString()}
                  </Badge>
                  {tos.isPublic && (
                    <Badge variant="secondary">Public</Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="document-actions-list">
                  <Link to={`/tos/${tos.id}`}>
                    <Button variant="outline" size="sm" data-testid={`view-tos-${index}`}>
                      <Eye size={14} />
                      View Document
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
                    Copy Sign Link
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigate(`/create?edit=${tos.id}`)}
                    data-testid={`edit-tos-${index}`}
                  >
                    <Edit size={14} />
                    Edit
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

  const renderSignedAgreements = () => (
    <div className="agreements-list">
      <div className="list-header">
        <div className="header-content">
          <h2 className="list-title">Signed Agreements</h2>
          <p className="list-description">
            Terms of Service documents you have digitally signed
          </p>
        </div>
      </div>

      {signedAgreements.length === 0 ? (
        <Card className="empty-state">
          <CardContent className="empty-content">
            <CheckCircle size={64} className="empty-icon" />
            <h3>No Signed Agreements Yet</h3>
            <p>Documents you sign will appear here with verification details</p>
          </CardContent>
        </Card>
      ) : (
        <div className="agreements-grid">
          {signedAgreements.map((agreement, index) => (
            <Card key={agreement.id} className="agreement-card" data-testid={`signed-agreement-${index}`}>
              <CardHeader>
                <div className="agreement-header">
                  <Avatar className="creator-avatar">
                    <AvatarFallback>
                      {agreement.createdBy.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="agreement-info">
                    <CardTitle className="agreement-title">{agreement.title}</CardTitle>
                    <CardDescription>Created by {agreement.createdBy}</CardDescription>
                  </div>
                </div>
                <div className="agreement-meta">
                  <Badge variant="secondary">
                    <CheckCircle size={12} />
                    Signed
                  </Badge>
                  <Badge variant="outline">
                    <Clock size={12} />
                    {new Date(agreement.signedAt).toLocaleDateString()}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="verification-info">
                  <h4>Verification Details</h4>
                  <div className="verification-hash">
                    <span>Hash: </span>
                    <code>{agreement.verificationHash}</code>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(agreement.verificationHash);
                        toast.success('Hash copied to clipboard');
                      }}
                    >
                      <Copy size={12} />
                    </Button>
                  </div>
                </div>
                
                <div className="agreement-actions">
                  <Link to={`/tos/${agreement.id}`}>
                    <Button variant="outline" size="sm" data-testid={`view-signed-${index}`}>
                      <ExternalLink size={14} />
                      View Document
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  if (!isConnected) {
    return (
      <div className="dashboard-page">
        <div className="container">
          <div className="auth-required">
            <Card className="auth-card">
              <CardContent className="auth-content">
                <AlertCircle size={64} className="auth-icon" />
                <h2>Wallet Connection Required</h2>
                <p>Please connect your wallet to access your dashboard and manage your TOS documents.</p>
                <Button onClick={() => navigate('/')} data-testid="go-home-btn">
                  Go Home
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <h1 className="page-title" data-testid="dashboard-title">
              <Settings className="title-icon" />
              Dashboard
            </h1>
            <p className="page-description">
              Manage your TOS documents and view signed agreements
            </p>
            {address && (
              <div className="wallet-info">
                <Badge variant="outline">Connected: {`${address.slice(0, 6)}...${address.slice(-4)}`}</Badge>
              </div>
            )}
          </div>
        </div>

        {/* Dashboard Content */}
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
            </TabsList>
            
            <TabsContent value="my-tos" className="tab-content">
              {renderMyTOS()}
            </TabsContent>
            
            <TabsContent value="signed" className="tab-content">
              {renderSignedAgreements()}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <style jsx>{`
        .dashboard-page {
          min-height: calc(100vh - 80px);
          padding: 2rem 0;
          background: var(--color-background);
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

        .auth-content h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: var(--color-text-primary);
        }

        .auth-content p {
          color: var(--color-text-secondary);
          margin-bottom: 2rem;
          line-height: 1.6;
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .header-content {
          max-width: 600px;
        }

        .page-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          color: var(--color-text-primary);
        }

        .title-icon {
          color: var(--color-primary);
        }

        .page-description {
          color: var(--color-text-secondary);
          font-size: 1.125rem;
          margin-bottom: 1rem;
          line-height: 1.6;
        }

        .wallet-info {
          margin-top: 0.5rem;
        }

        .dashboard-tabs {
          width: 100%;
        }

        .tabs-list {
          background: var(--color-surface-elevated);
          border: 1px solid var(--color-border);
          margin-bottom: 2rem;
        }

        .tab-content {
          margin-top: 0;
        }

        /* TOS List Styles */
        .list-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 2rem;
          gap: 2rem;
        }

        .header-content {
          flex: 1;
        }

        .list-title {
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: var(--color-text-primary);
        }

        .list-description {
          color: var(--color-text-secondary);
          line-height: 1.5;
        }

        .empty-state {
          border: 2px dashed var(--color-border);
          background: var(--color-surface);
        }

        .empty-content {
          padding: 4rem 2rem;
          text-align: center;
        }

        .empty-icon {
          color: var(--color-text-muted);
          margin-bottom: 1.5rem;
        }

        .empty-content h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          color: var(--color-text-primary);
        }

        .empty-content p {
          color: var(--color-text-secondary);
          margin-bottom: 2rem;
          line-height: 1.6;
        }

        .documents-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
          gap: 1.5rem;
        }

        .document-card, .agreement-card {
          background: var(--color-surface-elevated);
          transition: all var(--transition-fast);
        }

        .document-card:hover, .agreement-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-lg);
        }

        .card-header-content {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 1rem;
        }

        .document-info {
          flex: 1;
        }

        .document-title, .agreement-title {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: var(--color-text-primary);
        }

        .document-meta, .agreement-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .document-actions-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .agreements-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 1.5rem;
        }

        .agreement-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .creator-avatar {
          width: 40px;
          height: 40px;
        }

        .agreement-info {
          flex: 1;
        }

        .verification-info {
          margin-bottom: 1rem;
          padding: 1rem;
          background: var(--color-surface);
          border-radius: 0.5rem;
          border: 1px solid var(--color-border);
        }

        .verification-info h4 {
          font-size: 0.875rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          color: var(--color-text-primary);
        }

        .verification-hash {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
        }

        .verification-hash span {
          color: var(--color-text-muted);
        }

        .verification-hash code {
          font-family: monospace;
          background: var(--color-background);
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          border: 1px solid var(--color-border);
          flex: 1;
        }

        .agreement-actions {
          display: flex;
          gap: 0.5rem;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .documents-grid {
            grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          }
        }

        @media (max-width: 768px) {
          .dashboard-page {
            padding: 1rem 0;
          }

          .list-header {
            flex-direction: column;
            gap: 1rem;
          }

          .page-title {
            font-size: 1.5rem;
          }

          .documents-grid, .agreements-grid {
            grid-template-columns: 1fr;
          }

          .document-actions-list {
            flex-direction: column;
          }

          .card-header-content {
            flex-direction: column;
            gap: 0.75rem;
          }

          .verification-hash {
            flex-direction: column;
            align-items: flex-start;
          }

          .verification-hash code {
            width: 100%;
          }
        }

        @media (max-width: 640px) {
          .empty-content {
            padding: 2rem 1rem;
          }

          .auth-content {
            padding: 2rem 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;