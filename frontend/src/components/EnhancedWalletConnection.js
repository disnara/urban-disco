import React, { useState } from 'react';
import { useConnect, useDisconnect, useAccount } from 'wagmi';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Wallet, 
  CheckCircle, 
  Loader2,
  AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from './AuthProvider';

const EnhancedWalletConnection = ({ size = "default", showBalance = false }) => {
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { address, isConnected } = useAccount();
  const { authenticateUser, user } = useAuth();
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleConnect = async () => {
    try {
      setIsAuthenticating(true);
      
      // Get the injected connector (MetaMask, etc.)
      const injectedConnector = connectors.find(
        (connector) => connector.name.toLowerCase() === 'injected'
      ) || connectors[0];

      if (injectedConnector) {
        await connect({ connector: injectedConnector });
        toast.success('Wallet connected successfully!');
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      toast.error('Failed to connect wallet');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleDisconnect = () => {
    try {
      disconnect();
      toast.info('Wallet disconnected');
    } catch (error) {
      console.error('Failed to disconnect wallet:', error);
    }
  };

  if (isConnected && address) {
    return (
      <div className="wallet-connected">
        <Badge variant="secondary" className="connected-badge">
          <CheckCircle size={12} />
          <span className="wallet-address">
            {`${address.slice(0, 6)}...${address.slice(-4)}`}
          </span>
        </Badge>
        {size !== "sm" && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleDisconnect}
            data-testid="disconnect-wallet-btn"
          >
            Disconnect
          </Button>
        )}
        
        <style jsx>{`
          .wallet-connected {
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }
          
          .connected-badge {
            background: rgba(16, 185, 129, 0.1);
            color: var(--color-success);
            border-color: transparent;
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }
          
          .wallet-address {
            font-family: monospace;
            font-size: 0.875rem;
          }
        `}</style>
      </div>
    );
  }

  return (
    <Button
      onClick={handleConnect}
      disabled={isPending || isAuthenticating}
      size={size}
      variant="outline"
      data-testid="connect-wallet-btn"
    >
      {isPending || isAuthenticating ? (
        <>
          <Loader2 size={16} className="animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <Wallet size={16} />
          Connect Wallet
        </>
      )}
    </Button>
  );
};

export default EnhancedWalletConnection;