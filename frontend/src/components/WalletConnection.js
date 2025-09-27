import React, { useState, useEffect } from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Badge } from './ui/badge';
import { Wallet, ExternalLink, Copy, Check, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const WalletConnection = ({ isMobile = false }) => {
  const { address, isConnected, chain } = useAccount();
  const { connectors, connect, status, error } = useConnect();
  const { disconnect } = useDisconnect();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [connectingId, setConnectingId] = useState(null);
  const [copied, setCopied] = useState(false);

  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const handleConnect = async (connector) => {
    try {
      setConnectingId(connector.id);
      await connect({ connector });
      setIsDialogOpen(false);
      toast.success('Wallet connected successfully!');
    } catch (error) {
      console.error('Connection failed:', error);
      toast.error('Failed to connect wallet');
    } finally {
      setConnectingId(null);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    toast.info('Wallet disconnected');
  };

  const copyAddress = async () => {
    if (!address) return;
    
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      toast.success('Address copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy address');
    }
  };

  const openEtherscan = () => {
    if (!address || !chain) return;
    
    const baseUrl = chain.id === 1 
      ? 'https://etherscan.io' 
      : chain.blockExplorers?.default?.url || 'https://etherscan.io';
    
    window.open(`${baseUrl}/address/${address}`, '_blank');
  };

  // Connected state
  if (isConnected && address) {
    return (
      <div className={`wallet-connected ${isMobile ? 'mobile' : ''}`}>
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size={isMobile ? "default" : "sm"}
              className="wallet-trigger"
              data-testid="connected-wallet-button"
            >
              <div className="wallet-status">
                <div className="wallet-indicator connected" />
                <Wallet size={16} />
                <span className="wallet-address">{formatAddress(address)}</span>
                {chain && (
                  <Badge variant="secondary" className="chain-badge">
                    {chain.name}
                  </Badge>
                )}
              </div>
            </Button>
          </DialogTrigger>
          
          <DialogContent className="wallet-details-dialog" data-testid="wallet-details-dialog">
            <DialogHeader>
              <DialogTitle>Wallet Details</DialogTitle>
            </DialogHeader>
            
            <div className="wallet-info">
              <div className="wallet-info-section">
                <h4>Connected Address</h4>
                <div className="address-display">
                  <code className="address-code">{address}</code>
                  <div className="address-actions">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={copyAddress}
                      data-testid="copy-address-button"
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={openEtherscan}
                      data-testid="view-on-explorer-button"
                    >
                      <ExternalLink size={16} />
                    </Button>
                  </div>
                </div>
              </div>
              
              {chain && (
                <div className="wallet-info-section">
                  <h4>Network</h4>
                  <div className="network-info">
                    <Badge variant="outline">{chain.name}</Badge>
                    <span className="chain-id">Chain ID: {chain.id}</span>
                  </div>
                </div>
              )}
              
              <div className="wallet-actions">
                <Button
                  onClick={handleDisconnect}
                  variant="destructive"
                  className="disconnect-button"
                  data-testid="disconnect-wallet-button"
                >
                  Disconnect Wallet
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <style jsx>{`
          .wallet-connected {
            position: relative;
          }

          .wallet-trigger {
            border: 1px solid var(--color-border);
            transition: all var(--transition-fast);
          }

          .wallet-trigger:hover {
            border-color: var(--color-primary);
            transform: translateY(-1px);
          }

          .wallet-status {
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }

          .wallet-indicator {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background-color: var(--color-success);
            animation: pulse 2s infinite;
          }

          .wallet-address {
            font-family: monospace;
            font-size: 0.75rem;
            font-weight: 500;
          }

          .chain-badge {
            font-size: 0.625rem;
            padding: 0.125rem 0.375rem;
          }

          .wallet-info {
            padding: 1rem 0;
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
          }

          .wallet-info-section h4 {
            font-size: 0.875rem;
            font-weight: 600;
            color: var(--color-text-primary);
            margin-bottom: 0.5rem;
          }

          .address-display {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.75rem;
            background-color: var(--color-surface);
            border-radius: 0.5rem;
            border: 1px solid var(--color-border);
          }

          .address-code {
            flex: 1;
            font-family: monospace;
            font-size: 0.875rem;
            color: var(--color-text-primary);
            word-break: break-all;
          }

          .address-actions {
            display: flex;
            gap: 0.25rem;
          }

          .network-info {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }

          .chain-id {
            font-size: 0.75rem;
            color: var(--color-text-muted);
          }

          .wallet-actions {
            padding-top: 0.5rem;
            border-top: 1px solid var(--color-border);
          }

          .disconnect-button {
            width: 100%;
          }

          .mobile {
            width: 100%;
          }

          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}</style>
      </div>
    );
  }

  // Disconnected state
  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button
          variant={isMobile ? "outline" : "default"}
          size={isMobile ? "default" : "sm"}
          className="connect-wallet-trigger"
          data-testid="connect-wallet-button"
        >
          <Wallet size={16} />
          <span>{isMobile ? 'Connect Wallet' : 'Connect'}</span>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="wallet-connect-dialog" data-testid="wallet-connect-dialog">
        <DialogHeader>
          <DialogTitle>Connect Your Wallet</DialogTitle>
        </DialogHeader>
        
        <div className="wallet-options">
          <p className="wallet-description">
            Choose a wallet to connect and verify your identity for signing agreements.
          </p>
          
          {error && (
            <div className="error-message" data-testid="connection-error">
              <AlertCircle size={16} />
              <span>Connection failed: {error.message}</span>
            </div>
          )}
          
          <div className="connector-grid">
            {connectors.map((connector) => (
              <WalletOption
                key={connector.uid}
                connector={connector}
                onClick={() => handleConnect(connector)}
                isConnecting={connectingId === connector.id}
                disabled={status === 'pending'}
              />
            ))}
          </div>
        </div>

        <style jsx>{`
          .wallet-options {
            padding: 1rem 0;
          }

          .wallet-description {
            color: var(--color-text-secondary);
            font-size: 0.875rem;
            margin-bottom: 1.5rem;
            line-height: 1.5;
          }

          .error-message {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.75rem;
            background-color: rgba(239, 68, 68, 0.1);
            color: var(--color-error);
            border-radius: 0.5rem;
            font-size: 0.875rem;
            margin-bottom: 1rem;
          }

          .connector-grid {
            display: grid;
            gap: 0.75rem;
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
};

const WalletOption = ({ connector, onClick, isConnecting, disabled }) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const provider = await connector.getProvider();
        setReady(!!provider);
      } catch {
        setReady(false);
      }
    })();
  }, [connector]);

  const getWalletIcon = (connectorId) => {
    switch (connectorId) {
      case 'metaMask':
        return '🦊';
      case 'walletConnect':
        return '🔗';
      case 'coinbaseWallet':
        return '🔵';
      default:
        return '💼';
    }
  };

  return (
    <button
      className={`wallet-option ${!ready ? 'disabled' : ''}`}
      disabled={!ready || disabled}
      onClick={onClick}
      data-testid={`wallet-option-${connector.id}`}
    >
      {isConnecting ? (
        <div className="connecting-state">
          <Loader2 size={20} className="spin" />
          <span>Connecting...</span>
        </div>
      ) : (
        <div className="wallet-option-content">
          <div className="wallet-icon">
            {getWalletIcon(connector.id)}
          </div>
          <div className="wallet-info">
            <span className="wallet-name">{connector.name}</span>
            {!ready && <span className="unavailable">(Not Available)</span>}
          </div>
        </div>
      )}

      <style jsx>{`
        .wallet-option {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          width: 100%;
          padding: 1rem;
          border: 1px solid var(--color-border);
          border-radius: 0.75rem;
          background-color: var(--color-surface-elevated);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .wallet-option:hover:not(:disabled) {
          border-color: var(--color-primary);
          background-color: var(--color-surface);
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .wallet-option:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none !important;
        }

        .wallet-option.disabled {
          opacity: 0.6;
        }

        .connecting-state {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: var(--color-primary);
          font-weight: 500;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        .wallet-option-content {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .wallet-icon {
          font-size: 1.5rem;
        }

        .wallet-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .wallet-name {
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .unavailable {
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </button>
  );
};

export default WalletConnection;