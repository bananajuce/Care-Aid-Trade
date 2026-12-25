import { useEffect, useState } from 'react';
import { TonConnectUIProvider, TonConnectButton, useTonAddress, useTonWallet } from '@tonconnect/ui-react';
import { Wallet, Link2, Unlink, CheckCircle2 } from 'lucide-react';

const manifestUrl = `${window.location.origin}/tonconnect-manifest.json`;

/** Inner component: must live inside TonConnectUIProvider. */
function TonWalletInner({ onLinked }: { onLinked: (addr: string, kind: 'ton') => void }) {
  const address = useTonAddress();
  const wallet = useTonWallet();
  const [reported, setReported] = useState<string | null>(null);

  useEffect(() => {
    if (address && address !== reported) {
      setReported(address);
      onLinked(address, 'ton');
    }
    if (!address) setReported(null);
  }, [address, reported, onLinked]);

  return (
    <div className="rounded-3xl border-2 border-neutral-200 p-5 bg-white hover:border-crimson/40 transition">
      <div className="flex items-center gap-3 mb-3">
        <span className="w-10 h-10 rounded-2xl bg-sky-100 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-sky-600" />
        </span>
        <div className="flex-1">
          <p className="font-black">Tonkeeper</p>
          <p className="text-xs text-neutral-500">TON Network · TonConnect</p>
        </div>
        {address && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
      </div>
      {address ? (
        <div className="flex items-center gap-2">
          <code className="flex-1 text-xs bg-neutral-100 rounded-xl px-3 py-2 truncate" dir="ltr">
            {address.slice(0, 6)}…{address.slice(-6)}
          </code>
          <TonConnectButton className="!rounded-xl" />
        </div>
      ) : (
        <TonConnectButton className="!rounded-xl" />
      )}
      {wallet && address && (
        <p className="text-[11px] text-emerald-700 font-bold mt-2 flex items-center gap-1">
          <Link2 className="w-3 h-3" /> {address.slice(0, 10)}…{address.slice(-8)}
        </p>
      )}
    </div>
  );
}

export default function WalletConnect({ onLinked }: { onLinked: (addr: string, kind: 'ton' | 'evm') => void }) {
  return (
    <TonConnectUIProvider manifestUrl={manifestUrl}>
      <TonWalletInner onLinked={onLinked} />
    </TonConnectUIProvider>
  );
}

/** MetaMask / EVM injected-provider connect (window.ethereum, EIP-1193). */
export function MetaMaskConnect({ onLinked }: { onLinked: (addr: string, kind: 'ton' | 'evm') => void }) {
  const [addr, setAddr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function connect() {
    setErr(null);
    const eth = (window as unknown as { ethereum?: { request: (a: { method: string }) => Promise<string[]> } }).ethereum;
    if (!eth) {
      setErr('MetaMask not detected');
      return;
    }
    setBusy(true);
    try {
      const accounts = await eth.request({ method: 'eth_requestAccounts' });
      const a = accounts?.[0] ?? null;
      setAddr(a);
      if (a) onLinked(a, 'evm');
    } catch {
      setErr('Connection rejected');
    } finally {
      setBusy(false);
    }
  }

  function disconnect() {
    setAddr(null);
  }

  return (
    <div className="rounded-3xl border-2 border-neutral-200 p-5 bg-white hover:border-crimson/40 transition">
      <div className="flex items-center gap-3 mb-3">
        <span className="w-10 h-10 rounded-2xl bg-orange-100 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-orange-600" />
        </span>
        <div className="flex-1">
          <p className="font-black">MetaMask</p>
          <p className="text-xs text-neutral-500">BNB Smart Chain · EVM</p>
        </div>
        {addr && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
      </div>
      {addr ? (
        <div className="flex items-center gap-2">
          <code className="flex-1 text-xs bg-neutral-100 rounded-xl px-3 py-2 truncate" dir="ltr">
            {addr.slice(0, 6)}…{addr.slice(-6)}
          </code>
          <button onClick={disconnect} className="rounded-xl bg-neutral-100 hover:bg-neutral-200 transition px-3 py-2 text-xs font-bold flex items-center gap-1">
            <Unlink className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button
          onClick={connect}
          disabled={busy}
          className="btn-crimson w-full rounded-xl py-2.5 text-sm font-black disabled:opacity-60"
        >
          {busy ? '…' : 'Connect MetaMask'}
        </button>
      )}
      {err && <p className="text-xs text-red-600 font-bold mt-2">{err}</p>}
    </div>
  );
}
