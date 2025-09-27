import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Checkbox } from '../components/ui/checkbox';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { 
  FileText, 
  Shield, 
  Users, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  ExternalLink,
  ArrowLeft,
  Loader2,
  Twitter,
  MessageCircle,
  Wallet
} from 'lucide-react';
import { toast } from 'sonner';
import WalletConnection from '../components/WalletConnection';

const SignTOS = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  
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
    allowComments: true,
    signatures: []
  });
  
  const [connectionStates, setConnectionStates] = useState({
    discord: false,
    twitter: false,
    wallet: isConnected
  });
  
  const [hasAgreed, setHasAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [signatureComplete, setSignatureComplete] = useState(false);

  useEffect(() => {
    setConnectionStates(prev => ({
      ...prev,
      wallet: isConnected
    }));
  }, [isConnected]);

  const connectSocial = async (platform) => {
    setIsLoading(true);
    try {
      // Mock OAuth connection - in real app, this would redirect to OAuth provider
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setConnectionStates(prev => ({
        ...prev,
        [platform]: true
      }));
      
      toast.success(`${platform.charAt(0).toUpperCase() + platform.slice(1)} connected successfully!`);
    } catch (error) {
      toast.error(`Failed to connect ${platform}`);
    } finally {
      setIsLoading(false);
    }
  };

  const canSign = () => {
    if (tosData.requireAllConnections) {
      return connectionStates.discord && connectionStates.twitter && connectionStates.wallet && hasAgreed;
    }
    return (connectionStates.discord || connectionStates.twitter || connectionStates.wallet) && hasAgreed;
  };

  const handleSign = async () => {
    if (!canSign()) return;

    setIsLoading(true);
    try {
      // Mock signing process - in real app, this would call the backend
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setSignatureComplete(true);
      toast.success('Terms of Service signed successfully!');
    } catch (error) {
      toast.error('Failed to sign Terms of Service');
    } finally {
      setIsLoading(false);
    }
  };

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

  if (signatureComplete) {
    return (
      <div className="sign-tos-page">
        <div className="container-md">
          <div className="signature-success">
            <Card className="success-card">
              <CardContent className="success-content">
                <div className="success-icon">
                  <CheckCircle size={64} />
                </div>
                <h1 className="success-title">Successfully Signed!</h1>
                <p className="success-description">
                  You have successfully signed the Terms of Service. 
                  Your signature has been recorded with your verified identity.
                </p>
                
                <div className="signature-details">
                  <h3>Verification Summary</h3>
                  <div className="verification-list">
                    {connectionStates.discord && (
                      <div className="verification-item">
                        <MessageCircle size={16} />
                        <span>Discord Connected</span>
                        <CheckCircle size={16} className="verified" />
                      </div>
                    )}
                    {connectionStates.twitter && (
                      <div className="verification-item">
                        <Twitter size={16} />
                        <span>Twitter Connected</span>
                        <CheckCircle size={16} className="verified" />
                      </div>
                    )}
                    {connectionStates.wallet && (
                      <div className="verification-item">
                        <Wallet size={16} />
                        <span>Wallet Connected</span>
                        <CheckCircle size={16} className="verified" />
                      </div>
                    )}
                  </div>
                  
                  <div className="signature-timestamp">
                    <Clock size={16} />
                    <span>Signed on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</span>
                  </div>
                </div>

                <div className="success-actions">
                  <Button onClick={() => navigate('/dashboard')} data-testid="view-dashboard-btn">
                    View Dashboard
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/')} data-testid="home-btn">
                    Return Home
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <style jsx>{`
          .signature-success {
            min-height: calc(100vh - 160px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem 0;
          }

          .success-card {
            max-width: 500px;
            text-align: center;
          }

          .success-content {
            padding: 3rem;
          }

          .success-icon {
            color: var(--color-success);
            margin-bottom: 2rem;
            display: flex;
            justify-content: center;
          }

          .success-title {
            font-size: 2rem;
            font-weight: 700;
            margin-bottom: 1rem;
            color: var(--color-text-primary);
          }

          .success-description {
            color: var(--color-text-secondary);
            margin-bottom: 2rem;
            line-height: 1.6;
          }

          .signature-details {
            background: var(--color-surface);
            border-radius: 0.75rem;
            padding: 1.5rem;
            margin-bottom: 2rem;
            text-align: left;
          }

          .signature-details h3 {
            font-size: 1.125rem;
            font-weight: 600;
            margin-bottom: 1rem;
            color: var(--color-text-primary);
          }

          .verification-list {
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
            margin-bottom: 1rem;
          }

          .verification-item {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            color: var(--color-text-secondary);
          }

          .verification-item .verified {
            color: var(--color-success);
            margin-left: auto;
          }

          .signature-timestamp {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.875rem;
            color: var(--color-text-muted);
            padding-top: 0.75rem;
            border-top: 1px solid var(--color-border);
          }

          .success-actions {
            display: flex;
            gap: 1rem;
            justify-content: center;
          }

          @media (max-width: 640px) {
            .success-content {
              padding: 2rem 1.5rem;
            }

            .success-title {
              font-size: 1.5rem;
            }

            .success-actions {
              flex-direction: column;
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="sign-tos-page">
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
              <h1 className="page-title" data-testid="sign-tos-title">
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
                {tosData.isPublic && (
                  <Badge variant="secondary">Public Document</Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="sign-layout">
          {/* Document Content */}
          <div className="document-section">
            <Card className="document-card">
              <CardHeader>
                <CardTitle>Document Content</CardTitle>
                <CardDescription>
                  Please read the terms carefully before signing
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

            {/* Agreement Checkbox */}
            <Card className="agreement-card">
              <CardContent className="agreement-content">
                <div className="agreement-checkbox">
                  <Checkbox
                    id="agree-terms"
                    checked={hasAgreed}
                    onCheckedChange={setHasAgreed}
                    data-testid="agree-checkbox"
                  />
                  <Label htmlFor="agree-terms" className="agreement-label">
                    I have read and agree to the Terms of Service above
                  </Label>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Signature Section */}
          <div className="signature-section">
            <Card className="signature-card">
              <CardHeader>
                <CardTitle className="signature-title">
                  <Shield size={20} />
                  Identity Verification
                </CardTitle>
                <CardDescription>
                  Connect your accounts to verify your identity before signing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="verification-steps">
                  {tosData.requireAllConnections && (
                    <div className="requirement-notice">
                      <AlertCircle size={16} />
                      <span>All connections required</span>
                    </div>
                  )}

                  {/* Wallet Connection */}
                  <div className="connection-item">
                    <div className="connection-info">
                      <Wallet size={20} />
                      <div className="connection-details">
                        <h4>Crypto Wallet</h4>
                        <p>Verify ownership of your crypto wallet</p>
                      </div>
                    </div>
                    <div className="connection-status">
                      {connectionStates.wallet ? (
                        <Badge variant="secondary" className="connected-badge">
                          <CheckCircle size={12} />
                          Connected
                        </Badge>
                      ) : (
                        <WalletConnection />
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Discord Connection */}
                  <div className="connection-item">
                    <div className="connection-info">
                      <MessageCircle size={20} />
                      <div className="connection-details">
                        <h4>Discord</h4>
                        <p>Link your Discord account</p>
                      </div>
                    </div>
                    <div className="connection-status">
                      {connectionStates.discord ? (
                        <Badge variant="secondary" className="connected-badge">
                          <CheckCircle size={12} />
                          Connected
                        </Badge>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => connectSocial('discord')}
                          disabled={isLoading}
                          data-testid="connect-discord-btn"
                        >
                          {isLoading ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            'Connect'
                          )}
                        </Button>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Twitter Connection */}
                  <div className="connection-item">
                    <div className="connection-info">
                      <Twitter size={20} />
                      <div className="connection-details">
                        <h4>Twitter / X</h4>
                        <p>Link your Twitter account</p>
                      </div>
                    </div>
                    <div className="connection-status">
                      {connectionStates.twitter ? (
                        <Badge variant="secondary" className="connected-badge">
                          <CheckCircle size={12} />
                          Connected
                        </Badge>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => connectSocial('twitter')}
                          disabled={isLoading}
                          data-testid="connect-twitter-btn"
                        >
                          {isLoading ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            'Connect'
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                <Separator className="sign-separator" />

                {/* Sign Button */}
                <div className="sign-actions">
                  <Button
                    onClick={handleSign}
                    disabled={!canSign() || isLoading}
                    size="lg"
                    className="sign-button"
                    data-testid="sign-tos-btn"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Signing...
                      </>
                    ) : (
                      <>
                        <FileText size={16} />
                        Sign Terms of Service
                      </>
                    )}
                  </Button>
                  
                  {!canSign() && (
                    <p className="sign-requirements">
                      {!hasAgreed && 'Please read and agree to the terms above. '}
                      {tosData.requireAllConnections 
                        ? 'All identity connections are required to sign.'
                        : 'At least one identity connection is required to sign.'}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <style jsx>{`
        .sign-tos-page {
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

        .sign-layout {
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

        .agreement-card {
          background: var(--color-surface);
          border: 2px solid var(--color-border);
        }

        .agreement-content {
          padding: 1.5rem;
        }

        .agreement-checkbox {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
        }

        .agreement-label {
          font-weight: 500;
          line-height: 1.5;
          color: var(--color-text-primary);
          cursor: pointer;
        }

        .signature-section {
          position: sticky;
          top: 100px;
        }

        .signature-card {
          background: var(--color-surface-elevated);
        }

        .signature-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .verification-steps {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .requirement-notice {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem;
          background: rgba(59, 130, 246, 0.1);
          color: var(--color-primary);
          border-radius: 0.5rem;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .connection-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.75rem 0;
        }

        .connection-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex: 1;
        }

        .connection-details h4 {
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 0.25rem;
        }

        .connection-details p {
          font-size: 0.875rem;
          color: var(--color-text-muted);
          margin: 0;
        }

        .connection-status {
          flex-shrink: 0;
        }

        .connected-badge {
          background: rgba(16, 185, 129, 0.1);
          color: var(--color-success);
          border-color: transparent;
        }

        .sign-separator {
          margin: 1.5rem 0;
        }

        .sign-actions {
          text-align: center;
        }

        .sign-button {
          width: 100%;
          background: linear-gradient(135deg, var(--color-success), #059669);
          margin-bottom: 0.75rem;
        }

        .sign-button:hover:not(:disabled) {
          background: linear-gradient(135deg, #059669, #047857);
          transform: translateY(-1px);
          box-shadow: var(--shadow-lg);
        }

        .sign-requirements {
          font-size: 0.875rem;
          color: var(--color-text-muted);
          line-height: 1.4;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .sign-layout {
            grid-template-columns: 1fr;
          }

          .signature-section {
            position: relative;
            top: 0;
            order: -1;
          }
        }

        @media (max-width: 768px) {
          .sign-tos-page {
            padding: 1rem 0;
          }

          .header-content {
            flex-direction: column;
            gap: 1rem;
          }

          .page-title {
            font-size: 1.5rem;
          }

          .tos-meta {
            flex-direction: column;
            align-items: flex-start;
          }

          .connection-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
          }

          .connection-status {
            width: 100%;
            display: flex;
            justify-content: flex-end;
          }
        }
      `}</style>
    </div>
  );
};

export default SignTOS;