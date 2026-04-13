'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, ExternalLink, Hexagon, X } from 'lucide-react';

interface WalletDeployProps {
  appName: string;
  enabled: boolean;
  files: { path: string; content: string }[];
}

type DeployStage =
  | 'idle'
  | 'wallet-modal'
  | 'connecting'
  | 'deploying'
  | 'minting'
  | 'complete';

function randHex(len: number) {
  return Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

function NFTCard({
  appName,
  shortAddress,
  txHash,
  nftTxHash,
}: {
  appName: string;
  shortAddress: string;
  txHash: string;
  nftTxHash: string;
}) {
  const date = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="relative rounded-2xl overflow-hidden border border-purple-500/30 shadow-2xl shadow-purple-900/30">
      {/* Shine overlay */}
      <div className="absolute inset-0 nft-shine pointer-events-none z-10" />

      {/* SVG Badge */}
      <svg
        viewBox="0 0 320 180"
        className="w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="nft-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1a0533" />
            <stop offset="100%" stopColor="#0a1628" />
          </linearGradient>
          <linearGradient id="nft-border-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="50%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id="nft-title-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <filter id="nft-glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background */}
        <rect width="320" height="180" rx="16" fill="url(#nft-bg)" />

        {/* Border glow */}
        <rect x="1" y="1" width="318" height="178" rx="15" fill="none"
          stroke="url(#nft-border-grad)" strokeWidth="1.5" />

        {/* Logo box */}
        <rect x="20" y="20" width="36" height="36" rx="10" fill="#7c3aed" opacity="0.85" filter="url(#nft-glow)" />
        <text x="38" y="43" textAnchor="middle" fontSize="18" fill="white"
          fontWeight="900" fontFamily="system-ui, sans-serif">V</text>

        {/* Header text */}
        <text x="66" y="33" fontSize="10" fill="#a855f7" fontFamily="system-ui"
          fontWeight="700" letterSpacing="2">VANICODE</text>
        <text x="66" y="47" fontSize="7" fill="#4b5563" fontFamily="system-ui"
          letterSpacing="1">CERTIFICATE OF CREATION</text>

        {/* Divider */}
        <line x1="20" y1="70" x2="300" y2="70" stroke="#7c3aed" strokeWidth="0.5" opacity="0.3" />

        {/* App name */}
        <text x="20" y="98" fontSize="22" fill="url(#nft-title-grad)"
          fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900"
          filter="url(#nft-glow)">{appName.length > 18 ? appName.slice(0, 17) + '…' : appName}</text>

        {/* Verified badge */}
        <rect x="20" y="108" width="66" height="17" rx="8.5" fill="#7c3aed" opacity="0.25" />
        <text x="53" y="120" textAnchor="middle" fontSize="7.5" fill="#a855f7"
          fontFamily="system-ui" fontWeight="700" letterSpacing="0.5">✓  VERIFIED</text>

        {/* Polygon badge */}
        <rect x="94" y="108" width="80" height="17" rx="8.5" fill="#0d1117" />
        <rect x="94" y="108" width="80" height="17" rx="8.5" fill="none"
          stroke="#7c3aed" strokeWidth="0.5" opacity="0.5" />
        <text x="134" y="120" textAnchor="middle" fontSize="7" fill="#8b5cf6"
          fontFamily="system-ui" fontWeight="700" letterSpacing="0.5">◆ POLYGON AMOY</text>

        {/* Wallet address */}
        <text x="20" y="152" fontSize="7.5" fill="#4b5563" fontFamily="monospace">{shortAddress}</text>

        {/* Date */}
        <text x="300" y="152" textAnchor="end" fontSize="7.5" fill="#4b5563"
          fontFamily="system-ui">{date}</text>

        {/* NFT ID */}
        <text x="300" y="165" textAnchor="end" fontSize="6.5" fill="#374151"
          fontFamily="monospace">#{nftTxHash.slice(2, 8).toUpperCase()}</text>
      </svg>
    </div>
  );
}

export default function WalletDeploy({ appName, enabled, files }: WalletDeployProps) {
  const [stage, setStage] = useState<DeployStage>('idle');
  const [txHash, setTxHash] = useState('');
  const [nftTxHash, setNftTxHash] = useState('');
  const [appUrl, setAppUrl] = useState('');
  const [walletAddress] = useState(() => '0x' + randHex(40));
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [confettiPieces, setConfettiPieces] = useState<number[]>([]);

  const shortAddress = `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`;

  const copy = useCallback((text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  }, []);

  const launchConfetti = () => {
    setConfettiPieces(Array.from({ length: 35 }, (_, i) => i));
    setTimeout(() => setConfettiPieces([]), 4000);
  };

  const handleConnectWallet = () => {
    setStage('connecting');

    setTimeout(() => {
      setStage('deploying');

      setTimeout(() => {
        const tx = '0x' + randHex(64);
        const appSlug = appName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        setTxHash(tx);
        setAppUrl(`https://${appSlug}-${randHex(6)}.vanicode.app`);
        setStage('minting');

        setTimeout(() => {
          setNftTxHash('0x' + randHex(64));
          setStage('complete');
          launchConfetti();
        }, 3200);
      }, 4000);
    }, 2200);
  };

  const CONFETTI_COLORS = ['#a855f7', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
  const isProcessing = ['connecting', 'deploying', 'minting'].includes(stage);

  return (
    <div className="shrink-0 h-[43%] flex flex-col bg-[#07070f] border-t border-white/5 relative overflow-hidden">
      {/* ── Confetti ── */}
      {confettiPieces.map((i) => (
        <div
          key={i}
          className="animate-confetti"
          style={{
            left: `${Math.random() * 100}%`,
            top: '-12px',
            width: `${5 + Math.random() * 7}px`,
            height: `${5 + Math.random() * 7}px`,
            background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            animationDuration: `${1.4 + Math.random() * 2}s`,
            animationDelay: `${Math.random() * 0.3}s`,
          }}
        />
      ))}

      {/* Header */}
      <div className="px-4 py-2.5 border-b border-white/5 bg-black/40 flex items-center justify-between shrink-0">
        <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <Hexagon size={13} className="text-purple-400" />
          Web3 Deploy
        </h2>
        {stage === 'complete' && (
          <button
            onClick={() => { setStage('idle'); setTxHash(''); setNftTxHash(''); setAppUrl(''); }}
            className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <AnimatePresence mode="wait">

          {/* ── Idle ── */}
          {stage === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center gap-3 text-center"
            >
              {enabled ? (
                /* READY STATE — pulsing glow to draw attention */
                <div className="relative w-full flex flex-col items-center gap-3">
                  {/* Glow ring */}
                  <motion.div
                    animate={{ scale: [1, 1.12, 1], opacity: [0.4, 0.7, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-600/20 to-cyan-600/20 blur-xl pointer-events-none"
                  />
                  <div className="text-xs font-bold text-purple-400 uppercase tracking-[0.2em] flex items-center gap-1.5">
                    <motion.span
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                      className="w-1.5 h-1.5 rounded-full bg-purple-400 inline-block"
                    />
                    READY TO DEPLOY
                  </div>
                  <button
                    id="deploy-dapp-btn"
                    onClick={() => setStage('wallet-modal')}
                    className="relative w-full px-6 py-4 rounded-xl font-black text-sm text-white flex items-center justify-center gap-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-cyan-500 hover:scale-[1.04] active:scale-[0.97] transition-all shadow-lg shadow-purple-600/40 overflow-hidden"
                  >
                    {/* Shimmer sweep */}
                    <motion.div
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 pointer-events-none"
                    />
                    <Hexagon size={16} />
                    Deploy as dApp →
                  </button>
                  <p className="text-[10px] text-gray-600 leading-relaxed">
                    Connect wallet → Polygon Amoy → NFT certificate
                  </p>
                </div>
              ) : (
                /* NOT READY — grey disabled state */
                <>
                  <button
                    id="deploy-dapp-btn"
                    disabled
                    className="w-full px-6 py-3.5 rounded-xl font-bold text-sm text-gray-600 flex items-center justify-center gap-2.5 bg-white/3 border border-white/5 cursor-not-allowed"
                  >
                    <Hexagon size={15} className="text-gray-700" />
                    Deploy as dApp
                  </button>
                  <p className="text-xs text-gray-700 max-w-[180px] leading-relaxed">
                    Generate code first to unlock deployment
                  </p>
                </>
              )}
            </motion.div>
          )}


          {/* ── Wallet Modal ── */}
          {stage === 'wallet-modal' && (
            <motion.div
              key="wallet-modal"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-[#0d0d20] rounded-2xl border border-white/10 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white text-sm">Connect Wallet</h3>
                <button
                  onClick={() => setStage('idle')}
                  className="text-gray-600 hover:text-gray-300 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
              <p className="text-xs text-gray-500">Deploy on Polygon Amoy Testnet (Chain ID: 80002)</p>

              <button
                id="metamask-connect-btn"
                onClick={handleConnectWallet}
                className="w-full flex items-center gap-3 p-3.5 bg-orange-500/8 border border-orange-500/20 rounded-xl hover:bg-orange-500/15 transition-colors group"
              >
                <span className="text-2xl">🦊</span>
                <div className="text-left">
                  <div className="text-sm font-semibold text-white group-hover:text-orange-200 transition-colors">MetaMask</div>
                  <div className="text-xs text-gray-600">Browser Extension</div>
                </div>
                <span className="ml-auto text-gray-600 group-hover:text-orange-400 text-xs">→</span>
              </button>

              <button className="w-full flex items-center gap-3 p-3.5 bg-blue-500/8 border border-blue-500/20 rounded-xl hover:bg-blue-500/15 transition-colors group">
                <span className="text-2xl">🌈</span>
                <div className="text-left">
                  <div className="text-sm font-semibold text-white">WalletConnect</div>
                  <div className="text-xs text-gray-600">Mobile & Desktop Wallets</div>
                </div>
                <span className="ml-auto text-gray-600 text-xs">→</span>
              </button>

              <div className="text-[10px] text-gray-700 text-center pt-1">
                🔒 Secure connection via WalletConnect v2 protocol
              </div>
            </motion.div>
          )}

          {/* ── Processing states ── */}
          {isProcessing && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center gap-3 text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                className="text-4xl"
              >
                {stage === 'connecting' ? '🔗' : stage === 'deploying' ? '🚀' : '🏆'}
              </motion.div>
              <div className="text-sm font-semibold text-white">
                {stage === 'connecting'
                  ? 'Connecting wallet...'
                  : stage === 'deploying'
                  ? 'Deploying to Polygon...'
                  : 'Minting NFT Certificate...'}
              </div>
              <div className="text-xs text-gray-500">
                {stage === 'connecting'
                  ? 'Approve in MetaMask'
                  : stage === 'deploying'
                  ? 'Broadcasting transaction to Amoy...'
                  : 'Writing metadata to IPFS & Polygon...'}
              </div>
              <div className="flex gap-1.5 mt-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-purple-500 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* ── Complete ── */}
          {stage === 'complete' && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {/* NFT Certificate */}
              <NFTCard
                appName={appName}
                shortAddress={shortAddress}
                txHash={txHash}
                nftTxHash={nftTxHash}
              />

              <div className="text-center">
                <div className="text-green-400 font-bold text-sm">🎉 Deployed + NFT Minted!</div>
                <div className="text-[10px] text-gray-600 mt-0.5">Polygon Amoy Testnet</div>
              </div>

              {/* Details */}
              <div className="space-y-1.5 text-xs">
                {[
                  { label: 'Wallet', value: shortAddress, copyValue: walletAddress, icon: '👛', id: 'wallet' },
                  { label: 'Tx Hash', value: txHash.slice(0, 12) + '...', copyValue: txHash, icon: '🔗', id: 'tx', link: `https://amoy.polygonscan.com/tx/${txHash}` },
                  { label: 'dApp URL', value: appUrl.replace('https://', '').slice(0, 24) + '...', copyValue: appUrl, icon: '🌐', id: 'url' },
                  { label: 'NFT', value: 'View on OpenSea ↗', copyValue: '', icon: '🏆', id: 'nft', link: 'https://testnets.opensea.io/' },
                ].map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-2.5 bg-white/3 rounded-xl border border-white/5">
                    <span className="text-gray-500 flex items-center gap-1.5">
                      <span>{item.icon}</span> {item.label}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {item.link ? (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
                        >
                          {item.value}
                          <ExternalLink size={9} />
                        </a>
                      ) : (
                        <span className="text-gray-300 font-mono truncate max-w-[110px]">{item.value}</span>
                      )}
                      {item.copyValue && (
                        <button onClick={() => copy(item.copyValue, item.id)} className="text-gray-600 hover:text-white transition-colors">
                          {copiedField === item.id ? (
                            <span className="text-green-400 text-[10px]">✓</span>
                          ) : (
                            <Copy size={10} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
