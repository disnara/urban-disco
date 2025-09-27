import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Separator } from '../components/ui/separator';
import { 
  FileText, 
  Share2, 
  Clock, 
  Users, 
  Eye,
  ArrowLeft,
  Copy,
  ExternalLink,
  CheckCircle,
  MessageCircle,
  Twitter,
  Wallet,
  Download
} from 'lucide-react';
import { toast } from 'sonner';

const ViewTOS = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Mock TOS data - in real app, this would be fetched from backend
  const [tosData, setTosData] = useState({
    id: id,
    title: 'Terms of Service for MyApp',
    description: 'Digital agreement for using MyApp services',
    content: `# Terms of Service for MyApp

Welcome to MyApp. These terms and conditions outline the rules and regulations for the use of MyApp's services.

## 1. Acceptance of Terms

By accessing and using this service, you accept and agree to be bound by the terms and provision of this agreement.

## 2. User Accounts

When you create an account with us, you must provide information that is accurate, complete, and current at all times. You are responsible for safeguarding the password and for all activities that occur under your account.

## 3. Privacy Policy

Your privacy is important to us. Please review our Privacy Policy, which also governs your use of the Service, to understand our practices.

## 4. Prohibited Uses

You may not use our service:
- For any unlawful purpose or to solicit others to perform illegal acts
- To violate any international, federal, provincial or state regulations, rules or laws
- To transmit, or procure the sending of, any advertising or promotional material without our prior written consent

## 5. Termination

We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.

## 6. Changes to Terms

We reserve the right, at our sole discretion, to modify or replace these Terms at any time.

By signing below, you acknowledge that you have read and understand these terms and agree to be bound by them.`,
    createdBy: 'developer@myapp.com',
    createdAt: '2024-01-15T10:30:00Z',
    isPublic: true,
    requireAllConnections: true,
    allowComments: false,
    signatures: [
      {
        id: '1',
        signerInfo: {
          email: 'user1@example.com',
          connections: {
            discord: { username: 'user1#1234', verified: true },
            twitter: { username: '@user1', verified: true },
            wallet: { address: '0x1234...5678', verified: true }
          }
        },
        signedAt: '2024-01-16T14:22:00Z',
        verificationHash: 'abc123...'
      },
      {
        id: '2',
        signerInfo: {
          email: 'user2@example.com',
          connections: {
            discord: { username: 'user2#5678', verified: true },
            twitter: { username: '@user2', verified: true },
            wallet: { address: '0x5678...1234', verified: true }
          }
        },
        signedAt: '2024-01-17T09:15:00Z',
        verificationHash: 'def456...'
      },
      {
        id: '3',
        signerInfo: {
          email: 'user3@example.com',
          connections: {
            discord: { username: 'user3#9012', verified: true },
            twitter: { username: '@user3', verified: false },
            wallet: { address: '0x9012...3456', verified: true }
          }
        },
        signedAt: '2024-01-18T16:45:00Z',
        verificationHash: 'ghi789...'
      }
    ]
  });

  const [isLoading, setIsLoading] = useState(false);

  const renderMarkdownContent = (content) => {
    // Simple markdown to HTML conversion for display
    return content
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/\*\*(.*)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*)\*/g, '<em>$1</em>')
      .replace(/^- (.*$)/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/^\n/, '<p>')
      .replace(/\n$/, '</p>');
  };

  const shareDocument = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast.success('Document link copied to clipboard');
  };

  const shareToSign = () => {
    const signUrl = `${window.location.origin}/sign/${id}`;
    navigator.clipboard.writeText(signUrl);
    toast.success('Signing link copied to clipboard');
  };

  const getInitials = (email) => {
    return email.split('@')[0].charAt(0).toUpperCase();
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="view-tos-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="back-button"
            data-testid="back-button"
          >
            <ArrowLeft size={16} />
            Back
          </Button>
          
          <div className="header-content">
            <div className="header-text">
              <h1 className="page-title" data-testid="view-tos-title">
                <FileText className="title-icon" />
                {tosData.title}
              </h1>
              {tosData.description && (
                <p className="page-description">{tosData.description}</p>
              )}
              <div className="tos-meta">
                <Badge variant="outline">
                  <Users size={12} />
                  Created by {tosData.createdBy}
                </Badge>
                <Badge variant="outline">
                  <Clock size={12} />
                  {new Date(tosData.createdAt).toLocaleDateString()}
                </Badge>
                <Badge variant="outline">
                  <Eye size={12} />
                  {tosData.signatures.length} signatures
                </Badge>
                {tosData.isPublic && (
                  <Badge variant="secondary">Public Document</Badge>
                )}
              </div>
            </div>
            
            <div className="header-actions">
              <Button
                variant="outline"
                onClick={shareDocument}
                data-testid="share-document-btn"
              >
                <Share2 size={16} />
                Share Document
              </Button>
              <Button
                onClick={shareToSign}
                data-testid="share-sign-btn"
              >
                <Copy size={16} />
                Copy Signing Link
              </Button>
            </div>
          </div>
        </div>

        <div className="view-layout">
          {/* Document Content */}
          <div className="document-section">
            <Card className="document-card">
              <CardHeader>
                <CardTitle>Document Content</CardTitle>
                <CardDescription>
                  Terms of Service document ready for digital signatures
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div 
                  className="document-content"
                  dangerouslySetInnerHTML={{ __html: renderMarkdownContent(tosData.content) }}
                  data-testid="tos-content"
                />
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="actions-card">
              <CardContent className="actions-content">
                <div className="quick-actions">
                  <Link to={`/sign/${id}`}>
                    <Button size="lg" className="sign-action" data-testid="sign-this-tos-btn">
                      <FileText size={16} />
                      Sign This Document
                    </Button>
                  </Link>
                  
                  <div className="action-divider">
                    <Separator />
                    <span>or</span>
                    <Separator />
                  </div>
                  
                  <div className="secondary-actions">
                    <Button variant="outline" onClick={shareToSign} data-testid="share-for-signatures-btn">
                      <Share2 size={16} />
                      Share for Signatures
                    </Button>
                    <Button variant="outline" data-testid="download-pdf-btn">
                      <Download size={16} />
                      Download PDF
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Signatures Section */}
          <div className="signatures-section">
            <Card className="signatures-card">
              <CardHeader>
                <CardTitle className="signatures-title">
                  Signatures ({tosData.signatures.length})
                </CardTitle>
                <CardDescription>
                  Users who have digitally signed this document with verified identity
                </CardDescription>
              </CardHeader>
              <CardContent>
                {tosData.signatures.length === 0 ? (
                  <div className="no-signatures">
                    <FileText size={48} className="no-signatures-icon" />
                    <h3>No Signatures Yet</h3>
                    <p>Be the first to sign this document</p>
                    <Link to={`/sign/${id}`}>
                      <Button className="first-sign-btn" data-testid="first-sign-btn">
                        Sign First
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="signatures-list">
                    {tosData.signatures.map((signature, index) => (
                      <div key={signature.id} className="signature-item" data-testid={`signature-${index}`}>
                        <div className="signature-header">
                          <Avatar className="signature-avatar">
                            <AvatarFallback>
                              {getInitials(signature.signerInfo.email)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="signature-info">
                            <h4 className="signer-email">{signature.signerInfo.email}</h4>
                            <p className="signature-time">
                              <Clock size={12} />
                              Signed on {new Date(signature.signedAt).toLocaleDateString()} 
                              at {new Date(signature.signedAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        
                        <div className="verification-details">
                          <h5>Identity Verification</h5>
                          <div className="verification-list">
                            {signature.signerInfo.connections.discord && (
                              <div className="verification-item">
                                <MessageCircle size={14} />
                                <span>Discord: {signature.signerInfo.connections.discord.username}</span>
                                {signature.signerInfo.connections.discord.verified && (
                                  <CheckCircle size={14} className="verified-icon" />
                                )}
                              </div>
                            )}
                            
                            {signature.signerInfo.connections.twitter && (
                              <div className="verification-item">
                                <Twitter size={14} />
                                <span>Twitter: {signature.signerInfo.connections.twitter.username}</span>
                                {signature.signerInfo.connections.twitter.verified && (
                                  <CheckCircle size={14} className="verified-icon" />
                                )}
                              </div>
                            )}
                            
                            {signature.signerInfo.connections.wallet && (
                              <div className="verification-item">
                                <Wallet size={14} />
                                <span>Wallet: {formatAddress(signature.signerInfo.connections.wallet.address)}</span>
                                {signature.signerInfo.connections.wallet.verified && (
                                  <CheckCircle size={14} className="verified-icon" />
                                )}
                              </div>
                            )}
                          </div>
                          
                          <div className="verification-hash">
                            <span className="hash-label">Verification Hash:</span>
                            <code className="hash-value">{signature.verificationHash}</code>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                navigator.clipboard.writeText(signature.verificationHash);
                                toast.success('Hash copied to clipboard');
                              }}
                            >
                              <Copy size={12} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Document Stats */}
            <Card className="stats-card">
              <CardHeader>
                <CardTitle>Document Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-value">{tosData.signatures.length}</div>
                    <div className="stat-label">Total Signatures</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">
                      {tosData.signatures.filter(s => 
                        s.signerInfo.connections.discord?.verified && 
                        s.signerInfo.connections.twitter?.verified && 
                        s.signerInfo.connections.wallet?.verified
                      ).length}
                    </div>
                    <div className="stat-label">Fully Verified</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">
                      {Math.round((tosData.signatures.length / Math.max(tosData.signatures.length, 10)) * 100)}%
                    </div>
                    <div className="stat-label">Completion Rate</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <style jsx>{`
        .view-tos-page {
          min-height: calc(100vh - 80px);
          padding: 2rem 0;
          background: var(--color-background);
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .back-button {
          margin-bottom: 1rem;
        }

        .header-content {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 2rem;
        }

        .header-text {
          flex: 1;
        }

        .page-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          color: var(--color-text-primary);
        }

        .title-icon {
          color: var(--color-primary);
        }

        .page-description {
          color: var(--color-text-secondary);
          margin-bottom: 1rem;
          line-height: 1.6;
        }

        .tos-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
        }

        .header-actions {
          display: flex;
          gap: 0.75rem;
        }

        .view-layout {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 2rem;
          align-items: start;
        }

        .document-section {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .document-card {
          min-height: 400px;
        }

        .document-content {
          color: var(--color-text-primary);
          line-height: 1.7;
          max-height: 500px;
          overflow-y: auto;
          padding-right: 1rem;
        }

        .document-content h1 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: var(--color-text-primary);
        }

        .document-content h2 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          margin-top: 2rem;
          color: var(--color-text-primary);
        }

        .document-content h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          margin-top: 1.5rem;
          color: var(--color-text-primary);
        }

        .document-content p {
          margin-bottom: 1rem;
          color: var(--color-text-secondary);
        }

        .document-content ul {
          margin-bottom: 1rem;
          padding-left: 1.5rem;
        }

        .document-content li {
          margin-bottom: 0.25rem;
          color: var(--color-text-secondary);
        }

        .document-content strong {
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .document-content em {
          font-style: italic;
        }

        .actions-card {
          background: var(--color-surface);
          border: 2px solid var(--color-border);
        }

        .actions-content {
          padding: 1.5rem;
        }

        .quick-actions {
          text-align: center;
        }

        .sign-action {
          width: 100%;
          margin-bottom: 1.5rem;
          background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
        }

        .action-divider {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          color: var(--color-text-muted);
          font-size: 0.875rem;
        }

        .secondary-actions {
          display: flex;
          gap: 0.75rem;
        }

        .signatures-section {
          position: sticky;
          top: 100px;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .signatures-card {
          background: var(--color-surface-elevated);
        }

        .signatures-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .no-signatures {
          text-align: center;
          padding: 2rem 1rem;
        }

        .no-signatures-icon {
          color: var(--color-text-muted);
          margin-bottom: 1rem;
        }

        .no-signatures h3 {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 0.5rem;
        }

        .no-signatures p {
          color: var(--color-text-muted);
          margin-bottom: 1.5rem;
        }

        .first-sign-btn {
          background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
        }

        .signatures-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .signature-item {
          padding: 1rem;
          border: 1px solid var(--color-border);
          border-radius: 0.75rem;
          background: var(--color-background);
        }

        .signature-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .signature-avatar {
          width: 40px;
          height: 40px;
        }

        .signature-info {
          flex: 1;
        }

        .signer-email {
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 0.25rem;
        }

        .signature-time {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.75rem;
          color: var(--color-text-muted);
          margin: 0;
        }

        .verification-details {
          border-top: 1px solid var(--color-border);
          padding-top: 1rem;
        }

        .verification-details h5 {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 0.75rem;
        }

        .verification-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .verification-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          color: var(--color-text-secondary);
        }

        .verified-icon {
          color: var(--color-success);
          margin-left: auto;
        }

        .verification-hash {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          background: var(--color-surface);
          padding: 0.5rem;
          border-radius: 0.375rem;
        }

        .hash-label {
          color: var(--color-text-muted);
          white-space: nowrap;
        }

        .hash-value {
          font-family: monospace;
          color: var(--color-text-primary);
          background: var(--color-background);
          padding: 0.125rem 0.375rem;
          border-radius: 0.25rem;
          border: 1px solid var(--color-border);
          flex: 1;
          text-overflow: ellipsis;
          overflow: hidden;
        }

        .stats-card {
          background: var(--color-surface-elevated);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
        }

        .stat-item {
          text-align: center;
          padding: 1rem;
          background: var(--color-background);
          border-radius: 0.5rem;
          border: 1px solid var(--color-border);
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--color-primary);
          margin-bottom: 0.25rem;
        }

        .stat-label {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .view-layout {
            grid-template-columns: 1fr;
          }

          .signatures-section {
            position: relative;
            top: 0;
            order: -1;
          }
        }

        @media (max-width: 768px) {
          .view-tos-page {
            padding: 1rem 0;
          }

          .header-content {
            flex-direction: column;
            gap: 1rem;
          }

          .header-actions {
            width: 100%;
          }

          .page-title {
            font-size: 1.5rem;
          }

          .tos-meta {
            flex-direction: column;
            align-items: flex-start;
          }

          .secondary-actions {
            flex-direction: column;
          }

          .signature-header {
            flex-direction: column;
            align-items: flex-start;
            text-align: left;
          }

          .verification-hash {
            flex-direction: column;
            align-items: flex-start;
          }

          .hash-value {
            width: 100%;
          }
        }

        @media (max-width: 640px) {
          .header-actions {
            flex-direction: column;
          }

          .stats-grid {
            grid-template-columns: repeat(3, 1fr);
          }

          .stat-item {
            padding: 0.75rem 0.5rem;
          }

          .stat-value {
            font-size: 1.25rem;
          }
        }
      `}</style>
    </div>
  );
};

export default ViewTOS;