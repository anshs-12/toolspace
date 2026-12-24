import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { LogoMark } from '@/components/Icons';
import { useTheme } from '@/lib/theme';
import { PRESENCE_PATH, SOCKET_PATH, type Command, type Mark, type Update } from './protocol';
import { GAME_ABOUT, GAME_FAQ, GAME_STEPS } from './copy';
import { activeLabel, showsBadge, timeoutLabel } from './labels';

// Local icons from flag-icons, MIT license in public/game/flags/LICENSE.txt.
const flags = new Set('ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bv bw by bz ca cc cd cf cg ch ci ck cl cm cn co cp cr cu cv cw cx cy cz de dg dj dk dm do dz ec ee eg eh er es et fi fj fk fm fo fr ga gb gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu ic id ie il im in io iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pc pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt tv tw tz ua ug um us uy uz va vc ve vg vi vn vu wf ws xk ye yt za zm zw'.split(' '));
function Flag({ country }: { country: string }) {
  const file = `${country.toLowerCase()}.svg`;
  if (!flags.has(country.toLowerCase())) return <span className="flag flag-empty" aria-label="Country unavailable" role="img">⚑</span>;
  return <img width="28" height="21" className="flag" src={`/game/flags/${file}`} alt={country.toUpperCase() + ' flag'} />;
}
function Symbol({ mark }: { mark: Mark }) {
  return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={`mark mark-${mark.toLowerCase()}`}>
    {mark === 'X' ? <path d="M9 9l22 22M31 9L9 31" /> : <circle cx="20" cy="20" r="13" />}
  </svg>;
}

function socketUrl(path: string) {
  const url = new URL(path, location.href);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url;
}

function ActivePlayers() {
  const [count, setCount] = useState<number | null>(null);
  const [games, setGames] = useState<number | null>(null);
  const [connecting, setConnecting] = useState(true);
  useEffect(() => {
    let socket: WebSocket | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let delay = 2000;
    function stop() {
      clearTimeout(retry);
      const current = socket;
      socket = undefined;
      current?.close();
    }
    function open() {
      stop();
      socket = new WebSocket(socketUrl(PRESENCE_PATH));
      const current = socket;
      current.onmessage = event => {
        if (current !== socket) return;
        const { active, games } = JSON.parse(event.data);
        if (Number.isSafeInteger(active) && active >= 0) {
          delay = 2000;
          setConnecting(false);
          setCount(active);
          if (Number.isSafeInteger(games) && games >= 0) setGames(games);
        }
      };
      current.onclose = () => {
        if (current !== socket) return;
        setConnecting(false);
        setCount(null);
        retry = setTimeout(open, delay);
        delay = Math.min(delay * 2, 60_000);
      };
    }
    function hide() { stop(); setCount(null); }
    function show(event: PageTransitionEvent) { if (event.persisted) open(); }
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', show);
    open();
    return () => {
      stop();
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', show);
    };
  }, []);
  return <>
    {showsBadge(count) && (
      <span className="active-badge" data-live="true"
        title="Live count of people waiting or playing, including the practice partner. Opening the page does not join the game.">
        <span className="active-dot" aria-hidden="true" />
        {activeLabel(count as number)}
      </span>
    )}
    {games !== null && games > 0 && (
      <span className="games-played">{games.toLocaleString('en-US')} {games === 1 ? 'game' : 'games'} played</span>
    )}
  </>;
}

/**
 * Seconds left on the current move, counted from the deadline itself rather than
 * by ticking a number down, so a tab that was in the background for a while
 * shows the true time the moment it comes back.
 */
function useSecondsLeft(deadline: number | null): number | null {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (deadline === null) {
      setLeft(null);
      return;
    }
    const tick = () => setLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [deadline]);
  return left;
}

type Screen = Update | { type: 'idle' | 'connecting' | 'offline' | 'stopped' | 'departed' };
export default function TicTacToe() {
  const [screen, setScreen] = useState<Screen>({ type: 'idle' });
  const socketRef = useRef<WebSocket | null>(null);
  const match = screen.type === 'match' ? screen : null;
  const deadline = 'expiresAt' in screen ? screen.expiresAt : null;
  const canMove = !!match && !match.winner && match.turn === match.mark;
  const searching = screen.type === 'connecting' || screen.type === 'waiting';
  const playing = !!match && !match.winner;
  const secondsLeft = useSecondsLeft(playing ? deadline : null);
  // Stop while searching, Leave match during a round, Play again after one: with
  // none of those there is nothing for the left button to do, so it is not drawn.
  const showLeft = searching || playing || !!match?.winner;
  const { resolved, setChoice } = useTheme();

  // This tab's wins, losses and draws: counted when a round's result appears, kept only in memory
  const [tally, setTally] = useState({ wins: 0, losses: 0, draws: 0 });
  const lastWinner = useRef<Mark | 'draw' | null>(null);
  const winner = match?.winner ?? null;
  useEffect(() => {
    const before = lastWinner.current;
    lastWinner.current = winner;
    if (!winner || before || !match) return;
    setTally((t) => winner === 'draw' ? { ...t, draws: t.draws + 1 } : winner === match.mark ? { ...t, wins: t.wins + 1 } : { ...t, losses: t.losses + 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winner]);

  function send(command: Command) {
    if (socketRef.current?.readyState === WebSocket.OPEN) socketRef.current.send(JSON.stringify(command));
  }
  function close() {
    const socket = socketRef.current;
    socketRef.current = null;
    socket?.close();
  }
  function stop() {
    close();
    setScreen({ type: playing ? 'departed' : 'stopped' });
  }
  function connect() {
    close();
    setScreen({ type: 'connecting' });
    try {
      const socket = new WebSocket(socketUrl(SOCKET_PATH));
      socketRef.current = socket;
      socket.onmessage = event => {
        if (socketRef.current !== socket) return;
        const update = JSON.parse(event.data) as Update & { sentAt: number };
        if ('expiresAt' in update) update.expiresAt = Date.now() + Math.max(0, update.expiresAt - update.sentAt);
        setScreen(update);
      };
      socket.onclose = () => {
        if (socketRef.current === socket) {
          socketRef.current = null;
          setScreen(current => ['left', 'expired'].includes(current.type) ? current : { type: 'offline' });
        }
      };
    } catch {
      setScreen({ type: 'offline' });
    }
  }

  useEffect(() => {
    function pageHide() { close(); setScreen({ type: 'idle' }); }
    window.addEventListener('pagehide', pageHide);
    return () => { window.removeEventListener('pagehide', pageHide); close(); };
  }, []);
  useEffect(() => {
    if (screen.type === 'left' || screen.type === 'expired') {
      const timeout = setTimeout(close, 60_000);
      return () => clearTimeout(timeout);
    }
    if (screen.type !== 'connecting' && deadline === null) return;
    const watchedSocket = socketRef.current;
    const timeout = setTimeout(() => {
      if (socketRef.current !== watchedSocket) return;
      if (screen.type === 'connecting') {
        close();
        setScreen({ type: 'offline' });
      } else if (screen.type === 'waiting') {
        // The room waits a few seconds for a person, then hands over the partner.
        send({ type: 'next' });
      } else send({ type: 'expire' });
    }, deadline !== null ? Math.max(0, deadline - Date.now()) + 400 : 12_000);
    return () => clearTimeout(timeout);
  }, [deadline, screen.type]);

  const status = match ? (
    match.reason === 'timeout' && match.timeoutMark ? timeoutLabel(match.timeoutMark, match.mark)
      : match.winner === 'draw' ? 'Draw.' : match.winner ? (match.winner === match.mark ? 'You won.' : 'You lost.') : canMove ? 'Your turn.' : 'Their turn.'
  ) : screen.type === 'waiting' ? 'Looking for an opponent…'
    : screen.type === 'connecting' ? 'Connecting…'
    : screen.type === 'stopped' ? 'Search stopped.'
    : screen.type === 'departed' ? 'You left the match.'
    : screen.type === 'left' ? 'Opponent left.'
    : screen.type === 'expired' ? 'Timed out. Try another match.'
    : screen.type === 'offline' ? 'Couldn’t connect. Try again.'
    : 'Play a random stranger.';

  return <>
    <header className="game-header">
      <a href="/" className="game-brand" aria-label="Back to toolspace"><LogoMark size={26} /><span>toolspace</span></a>
      <div className="game-header-end">
        <a href="/" className="game-back"><ArrowLeft aria-hidden="true" />All tools</a>
        <button type="button" className="game-theme" onClick={() => setChoice(resolved === 'dark' ? 'light' : 'dark')}
          aria-label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
          {resolved === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </button>
      </div>
    </header>
    <main className="game">
      <div className="game-hero">
        <div className="game-live"><ActivePlayers /></div>
        <h1>Tic tac toe <span className="game-h1-marks" aria-hidden="true"><Symbol mark="X" /><Symbol mark="O" /></span></h1>
        <p className="tagline">Play a stranger from anywhere in the world.<strong>No names. No chat. No sign-up.</strong></p>
      </div>
      <section className="game-card" aria-label="Game">
        <div className="players">
          <div className="player player-you" data-turn={playing && canMove ? 'true' : undefined}>
            <span className="player-label">You</span>
            <span className="player-mark">{match ? <Symbol mark={match.mark} /> : <span className="player-empty">?</span>}</span>
          </div>
          <div className="game-status" aria-live="polite" aria-atomic="true">
            <strong>{status}</strong>
            {match && !match.winner && <span className="own-mark">You’re {match.mark}.</span>}
            {playing && secondsLeft !== null && (
              <span className="game-clock" data-low={secondsLeft <= 10 ? 'true' : undefined} aria-live="off"
                title="Time left for this move. When it runs out, the other player wins on time.">
                {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')} to move
              </span>
            )}
          </div>
          <div className="player player-them" data-turn={playing && !canMove ? 'true' : undefined}>
            <span className="player-label">{match?.opponentIsBot ? 'Bot' : 'Them'}</span>
            <span className="player-mark">
              {match
                ? (match.opponentIsBot ? <Symbol mark={match.mark === 'X' ? 'O' : 'X'} /> : <span className="connection"><Flag country={match.opponent} /></span>)
                : <span className="player-empty">{searching ? <span className="player-search" /> : '?'}</span>}
            </span>
          </div>
        </div>
        <div className="board" role="group" aria-label="Tic tac toe board" data-searching={searching ? 'true' : undefined}>
          {Array.from({ length: 9 }, (_, i) => {
            const mark = match?.board[i];
            return <button key={i} type="button" className={`cell${match?.line.includes(i) ? ' winning' : ''}`} disabled={!canMove || !!mark}
              data-hint={canMove && !mark ? match?.mark.toLowerCase() : undefined}
              aria-label={`Square ${i + 1}${mark ? `: ${mark}` : ': empty'}`}
              onClick={() => match && send({ type: 'move', cell: i, round: match.round, revision: match.revision })}>
              {mark && <Symbol mark={mark} />}
            </button>;
          })}
        </div>
        <div className={`actions${showLeft ? '' : ' actions-single'}`}>
          {showLeft && (
            <button type="button" className="again" disabled={!searching && !playing && (!match?.winner || match.wantsAgain)}
              onClick={() => searching || playing ? stop() : match && send({ type: 'again', round: match.round })}>
              {searching ? 'Stop' : playing ? 'Leave match' : match?.wantsAgain ? 'Waiting for them…' : 'Play again'}
            </button>
          )}
          <button type="button" className="next" disabled={searching}
            onClick={() => socketRef.current?.readyState === WebSocket.OPEN ? send({ type: 'next' }) : connect()}>
            {searching ? 'Searching…' : match || screen.type === 'left' ? 'Next opponent' : 'Find a match'}
          </button>
        </div>
        {match?.opponentIsBot
          ? <p className="game-note" role="status">Nobody else is waiting, so you are playing the practice partner. It plays this round out; press Next opponent afterwards and you will be matched with a person if one is waiting.</p>
          : (match?.opponentWantsAgain || !match) && <p className="game-note" role="status">{match ? 'Opponent wants a rematch.' : 'Only your country flag is shown to the other player.'}</p>}
      </section>
      {tally.wins + tally.losses + tally.draws > 0 && (
        <dl className="tally" aria-label="Your results in this tab">
          <div><dt>Wins</dt><dd>{tally.wins}</dd></div>
          <div><dt>Losses</dt><dd>{tally.losses}</dd></div>
          <div><dt>Draws</dt><dd>{tally.draws}</dd></div>
        </dl>
      )}
      <noscript>Turn on JavaScript to play.</noscript>
      <section className="game-about" aria-labelledby="about-heading">
        <h2 id="about-heading">What this is</h2>
        <p>{GAME_ABOUT}</p>
        <h2>How it works</h2>
        <ol className="game-steps">
          {GAME_STEPS.map((step) => <li key={step.title}><strong>{step.title}</strong><span>{step.body}</span></li>)}
        </ol>
        <h2>Questions</h2>
        <div className="game-faq">
          {GAME_FAQ.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>
    </main>
  </>;
}
