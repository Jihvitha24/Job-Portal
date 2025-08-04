import { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';

const Web3Context = createContext();

export const Web3Provider = ({ children }) => {
  const [walletAddress, setWalletAddress] = useState('');
  const [balance, setBalance] = useState(0);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [network, setNetwork] = useState(null);
  const [paymentContract, setPaymentContract] = useState(null);

  // Initialize provider and check if wallet is connected
  useEffect(() => {
    const initWeb3 = async () => {
      if (window.ethereum) {
        try {
          const provider = new ethers.providers.Web3Provider(window.ethereum);
          setProvider(provider);

          // Check if wallet is already connected
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            await handleWalletConnected(provider, accounts[0]);
          }

          // Listen for account changes
          window.ethereum.on('accountsChanged', (accounts) => {
            if (accounts.length > 0) {
              handleWalletConnected(provider, accounts[0]);
            } else {
              setWalletAddress('');
              setBalance(0);
              setSigner(null);
            }
          });

          // Listen for chain changes
          window.ethereum.on('chainChanged', () => {
            window.location.reload();
          });

        } catch (error) {
          console.error('Error initializing Web3:', error);
        }
      }
    };

    initWeb3();

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners();
      }
    };
  }, []);

  const handleWalletConnected = async (provider, address) => {
    try {
      const signer = provider.getSigner();
      setSigner(signer);
      setWalletAddress(address);

      // Get balance
      const balance = await provider.getBalance(address);
      setBalance(ethers.utils.formatEther(balance));

      // Get network
      const network = await provider.getNetwork();
      setNetwork(network);

      // Initialize contract (for demo, we're just using direct transfers)
      // In a real app, you would initialize your payment contract here
      // const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
      // setPaymentContract(contract);

    } catch (error) {
      console.error('Error connecting wallet:', error);
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask to use this feature!');
      return;
    }

    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      await handleWalletConnected(provider, accounts[0]);
    } catch (error) {
      console.error('Error connecting wallet:', error);
    }
  };

  const makePayment = async (amount, toAddress) => {
    if (!signer) {
      throw new Error('Wallet not connected');
    }

    try {
      const tx = await signer.sendTransaction({
        to: toAddress,
        value: ethers.utils.parseEther(amount.toString())
      });

      await tx.wait();
      return tx.hash;
    } catch (error) {
      console.error('Payment failed:', error);
      throw error;
    }
  };

  return (
    <Web3Context.Provider value={{
      walletAddress,
      balance,
      provider,
      signer,
      network,
      paymentContract,
      connectWallet,
      makePayment
    }}>
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => useContext(Web3Context);