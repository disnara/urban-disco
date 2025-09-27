import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Alert, AlertDescription } from './ui/alert';
import { 
  FileText, Shield, Users, Clock, CheckCircle, AlertCircle,
  ArrowLeft, Loader2, Twitter, MessageCircle, Wallet, Mail,
  DollarSign, Zap, Coins
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from './AuthProvider';
import AuthModal from './AuthModal';
import EnhancedWalletConnection from './EnhancedWalletConnection';

const EnhancedSignTOS = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const { user, connectDiscord, connectTwitter, connectGoogle } = useAuth();
  
  const [tosData, setTosData] = useState(null);
  const [connectionStates, setConnectionStates] = useState({
    discord: false,
    twitter: false,
    wallet: isConnected
  });
  const [hasAgreed, setHasAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [signatureComplete, setSignatureComplete] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [tokenGateVerified, setTokenGateVerified] = useState(false);
  const [isVerifyingTokenGate, setIsVerifyingTokenGate] = useState(false);

  useEffect(() => {
    fetchTOSDocument();
  }, [id]);

  useEffect(() => {
    setConnectionStates(prev => ({
      ...prev,
      wallet: isConnected,
      discord: !!user?.discord_id,
      twitter: !!user?.twitter_id
    }));
  }, [isConnected, user]);

  useEffect(() => {
    if (tosData && tosData.token_gate_contract && address) {
      verifyTokenGate();
    }
  }, [tosData, address]);

  const fetchTOSDocument = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/tos/${id}`);
      if (response.ok) {
        const document = await response.json();
        setTosData(document);
      } else {
        throw new Error('Document not found');
      }
    } catch (error) {
      console.error('Failed to fetch TOS document:', error);
      toast.error('Failed to load document');
      navigate('/');
    }
  };

  const verifyTokenGate = async () => {
    if (!tosData?.token_gate_contract || !address) return;

    setIsVerifyingTokenGate(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/token-gate/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wallet_address: address,
          tos_id: id
        })
      });

      if (response.ok) {
        const result = await response.json();
        setTokenGateVerified(result.verified);
        if (!result.verified) {
          toast.error(result.message);
        }
      }
    } catch (error) {
      console.error('Token gate verification failed:', error);
    } finally {
      setIsVerifyingTokenGate(false);
    }
  };

  const connectSocial = async (platform) => {
    setIsLoading(true);
    try {
      let connectFunction;
      switch (platform) {
        case 'discord':
          connectFunction = connectDiscord;
          break;
        case 'twitter':
          connectFunction = connectTwitter;
          break;
        default:
          throw new Error('Unknown platform');
      }

      await connectFunction();
      toast.success(`${platform.charAt(0).toUpperCase() + platform.slice(1)} connected successfully!`);
    } catch (error) {
      toast.error(`Failed to connect ${platform}`);
    } finally {
      setIsLoading(false);
    }
  };

  const canSign = () => {
    if (!hasAgreed || !tosData) return false;

    // Check token gate requirements
    if (tosData.token_gate_contract && !tokenGateVerified) return false;

    // Check verification requirements
    const connectedMethods = tosData.verification_options.filter(method => 
      connectionStates[method]
    );
    
    return connectedMethods.length > 0;
  };

  const handlePayment = async () => {
    if (!tosData.require_payment) return true;

    // Mock payment processing
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate payment
      
      const mockPayment = {
        amount: tosData.payment_amount,
        currency: tosData.payment_currency,
        transaction_hash: '0x' + Math.random().toString(16).substr(2, 64),
        status: 'completed',
        paid_at: new Date().toISOString()
      };
      
      setPaymentInfo(mockPayment);
      toast.success('Payment completed successfully!');
      return true;
    } catch (error) {
      toast.error('Payment failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSign = async () => {
    if (!canSign()) return;

    // Handle payment if required
    if (tosData.require_payment && !paymentInfo) {
      const paymentSuccess = await handlePayment();
      if (!paymentSuccess) return;
    }

    setIsLoading(true);
    try {
      const connectedIdentities = tosData.verification_options
        .filter(method => connectionStates[method])
        .map(method => ({
          platform: method,
          username: method === 'wallet' ? address : user?.[`${method}_id`] || `${method}_user`,
          address: method === 'wallet' ? address : null,
          user_id: method !== 'wallet' ? user?.[`${method}_id`] : null,
          verified: true,
          connected_at: new Date().toISOString()
        }));

      const signatureData = {
        tos_id: id,
        signer_email: user?.email,
        identity_connections: connectedIdentities,
        verification_hash: 'mock_hash_' + Date.now(),
        message_signed: `I agree to the terms: ${tosData.title}`,
        payment_info: paymentInfo
      };

      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/signatures`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signatureData)
      });

      if (response.ok) {
        setSignatureComplete(true);
        toast.success('Terms of Service signed successfully!');
      } else {
        throw new Error('Failed to create signature');
      }
    } catch (error) {
      console.error('Failed to sign TOS:', error);
      toast.error('Failed to sign Terms of Service');
    } finally {
      setIsLoading(false);
    }
  };

  const renderMarkdownContent = (content) => {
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

  if (!tosData) {
    return (
      <div className="sign-tos-page">
        <div className="container-md">
          <div className="loading-state">
            <Loader2 size={48} className="animate-spin" />
            <p>Loading document...</p>
          </div>
        </div>
      </div>
    );
  }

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
                  You have successfully signed the Terms of Service with enhanced verification and features.
                </p>
                
                <div className="signature-details">
                  <h3>Verification Summary</h3>
                  <div className="verification-list">
                    {Object.entries(connectionStates).map(([method, connected]) => {
                      if (!connected) return null;
                      const icons = {
                        wallet: <Wallet size={16} />,
                        discord: <MessageCircle size={16} />,
                        twitter: <Twitter size={16} />,
                        google: <Mail size={16} />
                      };
                      return (
                        <div key={method} className="verification-item">
                          {icons[method]}
                          <span>{method.charAt(0).toUpperCase() + method.slice(1)} Connected</span>
                          <CheckCircle size={16} className="verified" />
                        </div>
                      );
                    })}
                  </div>

                  {paymentInfo && (
                    <div className="payment-details">
                      <h4>Payment Confirmation</h4>
                      <p>Amount: {paymentInfo.amount} {paymentInfo.currency}</p>
                      <p>Transaction: {paymentInfo.transaction_hash}</p>
                    </div>
                  )}

                  {tosData.enable_nft_certificate && (
                    <div className="nft-details">
                      <Zap size={16} />
                      <span>NFT Certificate will be minted shortly</span>
                    </div>
                  )}
                  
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
      </div>
    );
  }

  return (
    <>
      <div className="sign-tos-page">
        <div className="container">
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
                  Created by {tosData.creator_email}
                </Badge>
                <Badge variant="outline">
                  <Clock size={12} />
                  {new Date(tosData.created_at).toLocaleDateString()}
                </Badge>
                {tosData.require_payment && (
                  <Badge variant="outline" className="payment-badge">
                    <DollarSign size={12} />
                    {tosData.payment_amount} {tosData.payment_currency}
                  </Badge>
                )}
                {tosData.enable_nft_certificate && (
                  <Badge variant="outline" className="nft-badge">
                    <Zap size={12} />
                    NFT Certificate
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {tosData.token_gate_contract && (
            <Alert className={`token-gate-alert ${tokenGateVerified ? 'verified' : 'unverified'}`}>
              <Coins size={16} />
              <AlertDescription>
                {isVerifyingTokenGate ? (
                  <div className="verifying">
                    <Loader2 size={16} className="animate-spin" />
                    Verifying token requirements...
                  </div>
                ) : tokenGateVerified ? (
                  <span className="verified-text">✅ Token gate requirements met</span>
                ) : (
                  <span className="unverified-text">❌ Insufficient token balance for access</span>
                )}
              </AlertDescription>
            </Alert>
          )}

          <div className="sign-layout">
            <div className="document-section">
              <Card className="document-card">
                <CardHeader>
                  <CardTitle>Document Content</CardTitle>
                  <CardDescription>Please read the terms carefully before signing</CardDescription>
                </CardHeader>
                <CardContent>
                  <div 
                    className="document-content"
                    dangerouslySetInnerHTML={{ __html: renderMarkdownContent(tosData.content) }}
                    data-testid="tos-content"
                  />
                </CardContent>
              </Card>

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

            <div className="signature-section">
              <Card className="signature-card">
                <CardHeader>
                  <CardTitle className="signature-title">
                    <Shield size={20} />
                    Identity Verification
                  </CardTitle>
                  <CardDescription>
                    Connect using any of the available methods to verify your identity
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="verification-steps">
                    <div className="available-methods">
                      <h4>Available Verification Methods:</h4>
                      <div className="methods-list">
                        {tosData.verification_options.map(method => (
                          <Badge key={method} variant="secondary" className="method-badge">
                            {method === 'wallet' && '🔗'}
                            {method === 'discord' && '💬'}
                            {method === 'twitter' && '🐦'}
                            {method === 'google' && '📧'}
                            {method.charAt(0).toUpperCase() + method.slice(1)}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    {tosData.verification_options.map((method) => {
                      const methodConfig = {
                        wallet: { icon: Wallet, name: 'Crypto Wallet', desc: 'Verify ownership of your crypto wallet' },
                        discord: { icon: MessageCircle, name: 'Discord', desc: 'Link your Discord account' },
                        twitter: { icon: Twitter, name: 'Twitter / X', desc: 'Link your Twitter account' }
                      };

                      const config = methodConfig[method];
                      if (!config) return null;

                      return (
                        <div key={method} className="connection-item">
                          <div className="connection-info">
                            <config.icon size={20} />
                            <div className="connection-details">
                              <h4>{config.name}</h4>
                              <p>{config.desc}</p>
                            </div>
                          </div>
                          <div className="connection-status">
                            {connectionStates[method] ? (
                              <Badge variant="secondary" className="connected-badge">
                                <CheckCircle size={12} />
                                Connected
                              </Badge>
                            ) : method === 'wallet' ? (
                              <EnhancedWalletConnection size="sm" />
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => connectSocial(method)}
                                disabled={isLoading}
                                data-testid={`connect-${method}-btn`}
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
                      );
                    })}
                  </div>

                  <Separator className="sign-separator" />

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
                          {tosData.require_payment && !paymentInfo ? 'Processing Payment...' : 'Signing...'}
                        </>
                      ) : (
                        <>
                          <FileText size={16} />
                          {tosData.require_payment && !paymentInfo 
                            ? `Pay ${tosData.payment_amount} ${tosData.payment_currency} & Sign` 
                            : 'Sign Terms of Service'
                          }
                        </>
                      )}
                    </Button>
                    
                    {!canSign() && (
                      <p className="sign-requirements">
                        {!hasAgreed && 'Please read and agree to the terms above. '}
                        {tosData.token_gate_contract && !tokenGateVerified && 'Token gate requirements must be met. '}
                        {'At least one identity connection is required to sign.'}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)}
        requiredMethods={tosData?.verification_options}
      />

      <style jsx>{`
        .sign-tos-page {
          min-height: calc(100vh - 80px);
          padding: 2rem 0;
        }

        .loading-state {
          min-height: calc(100vh - 160px);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          color: var(--color-text-secondary);
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .back-button {
          margin-bottom: 1rem;
        }

        .page-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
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

        .payment-badge {
          background: rgba(34, 197, 94, 0.1);
          color: var(--color-success);
        }

        .nft-badge {
          background: rgba(168, 85, 247, 0.1);
          color: #a855f7;
        }

        .token-gate-alert {
          margin-bottom: 1.5rem;
        }

        .token-gate-alert.verified {
          border-color: var(--color-success);
          background: rgba(34, 197, 94, 0.1);
        }

        .token-gate-alert.unverified {
          border-color: var(--color-destructive);
          background: rgba(239, 68, 68, 0.1);
        }

        .verifying {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .sign-layout {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 2rem;
          align-items: start;
        }

        .document-content {
          color: var(--color-text-primary);
          line-height: 1.7;
          max-height: 500px;
          overflow-y: auto;
        }

        .available-methods {
          margin-bottom: 1rem;
        }

        .available-methods h4 {
          font-size: 0.875rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          color: var(--color-text-primary);
        }

        .methods-list {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .method-badge {
          display: flex;
          align-items: center;
          gap: 0.25rem;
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
          margin-bottom: 0.25rem;
        }

        .connection-details p {
          font-size: 0.875rem;
          color: var(--color-text-muted);
          margin: 0;
        }

        .connected-badge {
          background: rgba(16, 185, 129, 0.1);
          color: var(--color-success);
          border-color: transparent;
          display: flex;
          align-items: center;
          gap: 0.5rem;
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
          text-align: center;
        }

        .signature-success {
          min-height: calc(100vh - 160px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 0;
        }

        .success-card {
          max-width: 600px;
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

        .payment-details, .nft-details {
          margin: 1rem 0;
          padding: 1rem;
          background: var(--color-background);
          border-radius: 0.5rem;
          border: 1px solid var(--color-border);
        }

        .payment-details h4 {
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .nft-details {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #a855f7;
          font-weight: 500;
        }

        .success-actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
        }

        @media (max-width: 1024px) {
          .sign-layout {
            grid-template-columns: 1fr;
          }

          .signature-section {
            order: -1;
          }
        }

        @media (max-width: 768px) {
          .page-title {
            font-size: 1.5rem;
          }

          .connection-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
          }

          .success-actions {
            flex-direction: column;
          }

          .success-content {
            padding: 2rem 1.5rem;
          }
        }
      `}</style>
    </>
  );
};

export default EnhancedSignTOS;