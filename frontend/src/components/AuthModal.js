import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { 
  Wallet, 
  MessageCircle, 
  Twitter, 
  Mail,
  Loader2,
  CheckCircle,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from './AuthProvider';
import EnhancedWalletConnection from './EnhancedWalletConnection';
import { useAccount } from 'wagmi';

const AuthModal = ({ isOpen, onClose, requiredMethods = [] }) => {
  const { connectDiscord, connectTwitter, connectGoogle, user, isLoading } = useAuth();
  const { isConnected } = useAccount();
  const [loadingMethod, setLoadingMethod] = useState(null);

  const authMethods = [
    {
      id: 'wallet',
      name: 'Crypto Wallet',
      icon: Wallet,
      description: 'Connect with MetaMask or other Web3 wallets',
      isConnected: isConnected,
      connect: () => {}, // Handled by EnhancedWalletConnection
      component: EnhancedWalletConnection
    },
    {
      id: 'discord',
      name: 'Discord',
      icon: MessageCircle,
      description: 'Sign in with your Discord account',
      isConnected: user?.discord_id,
      connect: connectDiscord
    },
    {
      id: 'twitter',
      name: 'Twitter / X',
      icon: Twitter,
      description: 'Sign in with your Twitter account',
      isConnected: user?.twitter_id,
      connect: connectTwitter
    },
    {
      id: 'google',
      name: 'Google',
      icon: Mail,
      description: 'Sign in with your Google account',
      isConnected: user?.google_id,
      connect: connectGoogle
    }
  ];

  const handleMethodConnect = async (method) => {
    if (method.isConnected) return;
    
    setLoadingMethod(method.id);
    try {
      await method.connect();
      toast.success(`${method.name} connected successfully!`);
    } catch (error) {
      toast.error(`Failed to connect ${method.name}`);
    } finally {
      setLoadingMethod(null);
    }
  };

  const isMethodRequired = (methodId) => {
    return requiredMethods.length === 0 || requiredMethods.includes(methodId);
  };

  const hasRequiredAuth = () => {
    if (requiredMethods.length === 0) {
      return authMethods.some(method => method.isConnected);
    }
    return requiredMethods.every(methodId => 
      authMethods.find(method => method.id === methodId)?.isConnected
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="auth-modal" data-testid="auth-modal">
        <DialogHeader>
          <div className="modal-header">
            <DialogTitle>Sign in to SignFi</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X size={16} />
            </Button>
          </div>
          <p className="modal-description">
            Choose your preferred method to access your dashboard and sign documents
          </p>
        </DialogHeader>
        
        <div className="auth-methods">
          {requiredMethods.length > 0 && (
            <div className="requirements-notice">
              <div className="notice-content">
                <strong>Required connections:</strong>
                <div className="required-methods">
                  {requiredMethods.map(methodId => {
                    const method = authMethods.find(m => m.id === methodId);
                    return method ? (
                      <Badge key={methodId} variant="outline" className="required-badge">
                        <method.icon size={12} />
                        {method.name}
                      </Badge>
                    ) : null;
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="methods-list">
            {authMethods.map((method, index) => {
              const isRequired = isMethodRequired(method.id);
              const isConnected = method.isConnected;
              const isCurrentlyLoading = loadingMethod === method.id;

              if (!isRequired) return null;

              return (
                <div key={method.id} className="method-item">
                  <div className="method-info">
                    <method.icon size={24} className="method-icon" />
                    <div className="method-details">
                      <h4 className="method-name">{method.name}</h4>
                      <p className="method-description">{method.description}</p>
                    </div>
                  </div>
                  
                  <div className="method-action">
                    {isConnected ? (
                      <Badge variant="secondary" className="connected-badge">
                        <CheckCircle size={12} />
                        Connected
                      </Badge>
                    ) : method.component ? (
                      <method.component size="sm" />
                    ) : (
                      <Button
                        onClick={() => handleMethodConnect(method)}
                        disabled={isCurrentlyLoading || isLoading}
                        variant="outline"
                        size="sm"
                        data-testid={`connect-${method.id}-btn`}
                      >
                        {isCurrentlyLoading ? (
                          <>
                            <Loader2 size={14} className="animate-spin" />
                            Connecting...
                          </>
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

          {hasRequiredAuth() && (
            <>
              <Separator />
              <div className="auth-complete">
                <div className="success-message">
                  <CheckCircle size={20} className="success-icon" />
                  <span>Ready to access SignFi features!</span>
                </div>
                <Button onClick={onClose} data-testid="continue-btn">
                  Continue
                </Button>
              </div>
            </>
          )}
        </div>

        <style jsx>{`
          .auth-modal {
            max-width: 500px;
          }

          .modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
          }

          .modal-description {
            color: var(--color-text-secondary);
            margin-top: 0.5rem;
          }

          .requirements-notice {
            background: rgba(59, 130, 246, 0.1);
            border: 1px solid rgba(59, 130, 246, 0.2);
            border-radius: 0.5rem;
            padding: 1rem;
            margin-bottom: 1.5rem;
          }

          .notice-content strong {
            color: var(--color-primary);
            display: block;
            margin-bottom: 0.5rem;
            font-size: 0.875rem;
          }

          .required-methods {
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
          }

          .required-badge {
            background: rgba(59, 130, 246, 0.1);
            color: var(--color-primary);
            border-color: rgba(59, 130, 246, 0.3);
            display: flex;
            align-items: center;
            gap: 0.25rem;
          }

          .methods-list {
            display: flex;
            flex-direction: column;
            gap: 1rem;
          }

          .method-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1rem;
            border: 1px solid var(--color-border);
            border-radius: 0.5rem;
            background: var(--color-surface);
          }

          .method-info {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            flex: 1;
          }

          .method-icon {
            color: var(--color-text-secondary);
          }

          .method-details {
            flex: 1;
          }

          .method-name {
            font-weight: 600;
            color: var(--color-text-primary);
            margin-bottom: 0.25rem;
          }

          .method-description {
            font-size: 0.875rem;
            color: var(--color-text-muted);
            margin: 0;
          }

          .method-action {
            flex-shrink: 0;
          }

          .connected-badge {
            background: rgba(16, 185, 129, 0.1);
            color: var(--color-success);
            border-color: transparent;
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }

          .auth-complete {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 1rem;
            background: rgba(16, 185, 129, 0.05);
            border-radius: 0.5rem;
            border: 1px solid rgba(16, 185, 129, 0.2);
          }

          .success-message {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            color: var(--color-success);
            font-weight: 500;
          }

          .success-icon {
            color: var(--color-success);
          }

          @media (max-width: 640px) {
            .method-item {
              flex-direction: column;
              align-items: flex-start;
              gap: 0.75rem;
            }

            .method-action {
              width: 100%;
              display: flex;
              justify-content: flex-end;
            }

            .auth-complete {
              flex-direction: column;
              gap: 1rem;
              text-align: center;
            }
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;