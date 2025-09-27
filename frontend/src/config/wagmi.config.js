import { createConfig, http } from 'wagmi'
import { mainnet, sepolia } from 'wagmi/chains'
import { injected, walletConnect, coinbaseWallet } from 'wagmi/connectors'

const projectId = process.env.REACT_APP_WALLETCONNECT_PROJECT_ID || 'demo-project-id'

export const config = createConfig({
  chains: [mainnet, sepolia],
  connectors: [
    injected(),
    walletConnect({
      projectId,
      metadata: {
        name: 'SignFi - Digital TOS Agreements',
        description: 'Create, share, and digitally sign Terms of Service agreements with verifiable identity',
        url: 'https://signfi.app',
        icons: ['https://signfi.app/icon.png'],
      },
      showQrModal: true,
    }),
    coinbaseWallet({
      appName: 'SignFi - Digital TOS Agreements',
      appLogoUrl: 'https://signfi.app/logo.png',
    }),
  ],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
  },
  batch: {
    multicall: {
      batchSize: 1024 * 200,
      wait: 16,
    },
  },
  pollingInterval: 4000,
})