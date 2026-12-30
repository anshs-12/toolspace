import { useState } from 'react';
import { toast } from 'sonner';
import { Copy, TriangleAlert } from 'lucide-react';
import { BCRYPT_MAX_BYTES, bcryptByteLength, bcryptRounds, hashBcrypt, verifyBcrypt } from '@/lib/bcryptTool';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IconButton, StatusLine, copyText } from './shared';
import ToolBar from './ToolBar';
import { useToolRun } from '@/lib/analytics';

export default function BcryptTool() {
  // Passwords are secrets: memory only, never saved
  const [password, setPassword] = useState('');
  const [rounds, setRounds] = useState(12);
  const [hash, setHash] = useState('');
  const [checkHash, setCheckHash] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const bytes = bcryptByteLength(password);
  useToolRun(hash || null);

  const generate = async () => {
    if (!password) return;
    setBusy(true);
    try {
      setHash(await hashBcrypt(password, rounds));
    } catch {
      toast.error('Hashing failed in this browser');
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setBusy(true);
    try {
      setResult(await verifyBcrypt(password, checkHash));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ToolBar onExample={() => { setPassword('correct horse battery staple'); setRounds(10); }} />
      <div className="tool-panes">
        <div className="flex min-w-0 flex-col gap-4 p-4">
          <div>
            <Label htmlFor="bcrypt-password" className="mb-2 block font-mono text-[12.5px] font-normal text-muted-foreground">password (never leaves this tab)</Label>
            <Input id="bcrypt-password" type="password" value={password} onChange={(e) => { setPassword(e.target.value); setResult(null); }} autoComplete="off" spellCheck={false} placeholder="Password to hash or check" />
            {bytes > BCRYPT_MAX_BYTES && (
              <p className="mt-2 flex items-center gap-1 text-[12.5px] text-amber-700 dark:text-amber-400">
                <TriangleAlert className="size-3.5" aria-hidden="true" /> {bytes} bytes: bcrypt only uses the first 72, the rest is ignored.
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="bcrypt-rounds" className="mb-2 block font-mono text-[12.5px] font-normal text-muted-foreground">cost (rounds): {rounds}</Label>
            <input id="bcrypt-rounds" type="range" min={4} max={14} value={rounds} onChange={(e) => setRounds(Number(e.target.value))} className="w-full" />
            <p className="mt-1 text-[12.5px] text-muted-foreground">12 is a sane default today. Each +1 doubles the work.</p>
          </div>
          <Button onClick={generate} disabled={!password || busy}>{busy ? 'Working…' : 'Generate hash'}</Button>
          {hash && (
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12.5px] text-muted-foreground">hash</span>
                <div className="ml-auto"><IconButton label="Copy hash" onClick={() => copyText(hash, 'Hash copied')}><Copy /></IconButton></div>
              </div>
              <output className="mt-1 block font-mono text-[12.5px] break-all" aria-label="bcrypt hash">{hash}</output>
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-4 p-4">
          <div>
            <Label htmlFor="bcrypt-check" className="mb-2 block font-mono text-[12.5px] font-normal text-muted-foreground">verify: paste an existing hash</Label>
            <Input id="bcrypt-check" value={checkHash} onChange={(e) => { setCheckHash(e.target.value); setResult(null); }} autoComplete="off" spellCheck={false} placeholder="$2b$12$…" className="font-mono text-[13px]" />
            {checkHash.trim() && bcryptRounds(checkHash) === null && <p className="mt-2 text-[12.5px] text-muted-foreground">That does not look like a bcrypt hash yet.</p>}
            {bcryptRounds(checkHash) !== null && <p className="mt-2 text-[12.5px] text-muted-foreground">Cost recorded in this hash: {bcryptRounds(checkHash)}</p>}
          </div>
          <Button variant="outline" onClick={verify} disabled={!password || !checkHash.trim() || busy}>Check password against hash</Button>
          {result !== null && (
            <StatusLine tone={result ? 'ok' : 'error'} label="bcrypt verification">
              {result ? 'Match: this password produced that hash' : 'No match'}
            </StatusLine>
          )}
        </div>
      </div>
    </>
  );
}
