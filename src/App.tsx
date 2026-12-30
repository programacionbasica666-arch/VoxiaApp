import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, Volume2, VolumeX, RotateCcw, MoveUp, MoveDown, Sparkles, Music2 } from 'lucide-react';

type Mode = 'ready' | 'running' | 'over' | 'won';
type Obstacle = { id: number; x: number; kind: 'flower' | 'cloud'; passed: boolean };

const GOAL = 1500;
const LETTER = 'Mi vida hermosa, ¡felices 3 meses! Hoy cumplimos tres meses juntas y mi corazón no cabe de la felicidad por tenerte en mi vida. Desde que llegaste, todo se volvió más bonito, más cálido y más lleno de luz. Eres lo mejor que me ha pasado y cada día me enamoro un poquito más de ti. Quiero que sepas que te amo demasiado, mucho más de lo que cualquier palabra podría explicar. Honestamente, siento que no podría vivir sin ti: te has vuelto mi calma en los días difíciles, mi sonrisa favorita al despertar, mi refugio y la persona con la que quiero compartir absolutamente todo. Aunque hoy nos separe la distancia, jamás he sentido a alguien tan cerca de mi corazón como a ti. Amo la mujer increíble que eres, tu dulzura, la forma tan bonita en que me quieres y la paz infinita que me das. Estoy muy feliz de que seas mi novia y de poder decir que eres el amor de mi vida. Sueño todos los días con nuestro primer abrazo, con por fin tomar tu mano y no soltarla nunca más. Imagino una vida entera a tu lado: despertar juntas cada mañana, viajar por el mundo, reírnos por cualquier tontería, llenar nuestra casita de lirios y, cuando llegue el momento, formar nuestra familia y tener nuestros bebitos juntas, rodeados de todo el amor que nos tenemos. Gracias por estos tres meses, por quedarte, por elegirme y por amarme tan bonito. Te prometo cuidarte, respetarte y amarte con toda mi alma hoy, mañana y por el resto de mi vida. Con todo mi amor, tú bebita 💕';

function Dino({ ducking = false, airborne = false }: { ducking?: boolean; airborne?: boolean }) {
  return (
    <svg className={`dino-art ${ducking ? 'ducking' : ''} ${airborne ? 'airborne' : ''}`} viewBox="0 0 118 112" role="img" aria-label="Dino Rosita, una dinosauria rosa">
      <ellipse cx="58" cy="103" rx="40" ry="7" fill="#b96382" opacity=".17" />
      <path d="M20 70c-8-9-15-13-18-11-3 2 3 12 12 20l11 8" fill="#e99ab1" stroke="#bb6b84" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M26 56c0-17 13-30 31-30h18c15 0 25 11 25 26v28c0 10-7 17-17 17H48c-14 0-22-9-22-22z" fill="#f2a9bd" stroke="#bd7189" strokeWidth="2.5" />
      <path d="M42 31l2-13 11 10 8-17 8 17 12-9 1 17" fill="#f2a9bd" stroke="#bd7189" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M83 40c16-1 25 7 25 18s-8 17-20 17H74c-5 0-9-4-9-9V53c0-8 7-12 18-13z" fill="#f2a9bd" stroke="#bd7189" strokeWidth="2.5" />
      <ellipse cx="91" cy="54" rx="2.6" ry="3.3" fill="#51364a" />
      <circle cx="101" cy="63" r="2.2" fill="#bd7189" />
      <ellipse cx="83" cy="66" rx="5" ry="2.8" fill="#ee7898" opacity=".8" />
      <path d="M89 70q4 4 8 0" fill="none" stroke="#9f526e" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M39 96v6m22-6v6m21-6v6" stroke="#bd7189" strokeWidth="3" strokeLinecap="round" />
      <path d="M31 61l-5 4m12 14 5 2m29 7 5-2" stroke="#cf7f99" strokeWidth="2" strokeLinecap="round" />
      <path d="M70 33q4-5 8 0M54 35q4-5 8 0" fill="none" stroke="#fff4ef" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 35l2 4 4 .5-3 2.7.7 4-3.7-2-3.6 2 .7-4-3-2.7 4-.5z" fill="#f1bb69" />
    </svg>
  );
}

function Puppy({ style = 'pochacco' }: { style?: 'pochacco' | 'snoopy' }) {
  return (
    <svg viewBox="0 0 70 70" className={`puppy puppy-${style}`} aria-hidden="true">
      <ellipse cx="35" cy="63" rx="25" ry="4" fill="#8a7780" opacity=".14" />
      <path d="M14 26C8 15 10 5 17 7c7 2 11 11 13 15M56 25c7-12 5-21-2-19-7 2-10 10-12 17" fill={style === 'snoopy' ? '#413c3c' : '#fdf6f1'} stroke="#483b40" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M15 27c0-12 9-19 20-19s21 8 21 20v18c0 11-9 17-21 17S15 56 15 46z" fill="#fff8f2" stroke="#483b40" strokeWidth="2.5" />
      <ellipse cx="28" cy="34" rx="2" ry="2.5" fill="#423a3d" /><ellipse cx="43" cy="34" rx="2" ry="2.5" fill="#423a3d" />
      <ellipse cx="35" cy="40" rx="4" ry="3" fill="#413c3c" />
      <path d="M31 46q4 4 8 0" fill="none" stroke="#65515a" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M22 52q13 6 26 0" fill="none" stroke={style === 'snoopy' ? '#d6758b' : '#a77782'} strokeWidth="4" strokeLinecap="round" />
      {style === 'pochacco' && <path d="M22 16q4-3 8 0m10 0q4-3 8 0" fill="none" stroke="#d78096" strokeWidth="2" />}
    </svg>
  );
}

function App() {
  const [mode, setMode] = useState<Mode>('ready');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem('dino-rosita-best') || 0));
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [muted, setMuted] = useState(true);
  const [ducking, setDucking] = useState(false);
  const [jumpY, setJumpY] = useState(0);
  const [reasons, setReasons] = useState(0);
  const areaRef = useRef<HTMLDivElement>(null);
  const engine = useRef({ y: 0, vy: 0, duck: false, last: 0, next: 1.4, elapsed: 0, obstacles: [] as Obstacle[], id: 0, score: 0, lastReason: 0 });
  const audioRef = useRef<AudioContext | null>(null);

  const ping = useCallback((frequency = 660) => {
    if (muted) return;
    try {
      const Audio = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Audio) return;
      audioRef.current ??= new Audio();
      const ctx = audioRef.current;
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(.045, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .16);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + .17);
    } catch { /* Sound is an optional local flourish. */ }
  }, [muted]);

  const start = useCallback(() => {
    engine.current = { y: 0, vy: 0, duck: false, last: 0, next: .8, elapsed: 0, obstacles: [], id: 0, score: 0, lastReason: 0 };
    setScore(0); setReasons(0); setObstacles([]); setJumpY(0); setDucking(false); setMode('running');
  }, []);

  const jump = useCallback(() => {
    if (mode === 'ready' || mode === 'over') { start(); return; }
    if (mode !== 'running') return;
    const e = engine.current;
    if (e.y === 0 && !e.duck) { e.vy = 590; ping(740); }
  }, [mode, ping, start]);

  const beginDuck = useCallback(() => {
    if (mode === 'running') { engine.current.duck = true; setDucking(true); }
  }, [mode]);
  const endDuck = useCallback(() => { engine.current.duck = false; setDucking(false); }, []);

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      if (['Space', 'ArrowUp', 'KeyW', 'ArrowDown', 'KeyS'].includes(event.code)) event.preventDefault();
      if (event.repeat) return;
      if (['Space', 'ArrowUp', 'KeyW', 'Enter'].includes(event.code)) jump();
      if (['ArrowDown', 'KeyS'].includes(event.code)) beginDuck();
    };
    const keyUp = (event: KeyboardEvent) => {
      if (['ArrowDown', 'KeyS'].includes(event.code)) endDuck();
    };
    window.addEventListener('keydown', keyDown, { passive: false });
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', endDuck);
    return () => {
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', endDuck);
    };
  }, [beginDuck, endDuck, jump]);

  useEffect(() => {
    if (mode !== 'running') return;
    let frame = 0;
    let lastPaint = 0;
    const tick = (now: number) => {
      const e = engine.current;
      const dt = Math.min((now - (e.last || now)) / 1000, .045);
      e.last = now; e.elapsed += dt;
      e.y += e.vy * dt;
      e.vy -= 1500 * dt;
      if (e.y < 0) { e.y = 0; e.vy = 0; }
      e.score = Math.min(GOAL, e.score + dt * 39);
      const currentScore = Math.floor(e.score);
      if (currentScore >= GOAL) {
        setScore(GOAL);
        setReasons(10);
        setMode('won');
        ping(880);
        return;
      }
      const nextReason = Math.floor(currentScore / 150);
      if (nextReason > e.lastReason) { e.lastReason = nextReason; setReasons(nextReason); ping(520 + nextReason * 35); }
      if (e.elapsed >= e.next) {
        e.elapsed = 0;
        e.next = Math.max(.85, 1.5 - currentScore / 1800) + Math.random() * .35;
        e.id += 1;
        e.obstacles.push({ id: e.id, x: 104, kind: Math.random() > .72 ? 'cloud' : 'flower', passed: false });
      }
      const speed = 27 + Math.min(currentScore / 45, 13);
      e.obstacles = e.obstacles.map((item) => ({ ...item, x: item.x - speed * dt })).filter((item) => item.x > -12);
      const collision = e.obstacles.some((item) => item.x < 23 && item.x > 9 && (
        item.kind === 'flower' ? e.y < 43 && !e.duck : e.y > 17 || !e.duck
      ));
      if (collision) {
        const finalScore = Math.floor(e.score);
        setScore(finalScore);
        setBest((old) => {
          const nextBest = Math.max(old, finalScore);
          localStorage.setItem('dino-rosita-best', String(nextBest));
          return nextBest;
        });
        setMode('over');
        ping(210);
        return;
      }
      if (currentScore % 3 === 0 && now - lastPaint > 34) {
        setScore(currentScore); setObstacles([...e.obstacles]); setJumpY(e.y); setDucking(e.duck); lastPaint = now;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [mode, ping]);

  useEffect(() => {
    if (mode === 'won') {
      setBest((old) => {
        const nextBest = Math.max(old, GOAL);
        localStorage.setItem('dino-rosita-best', String(nextBest));
        return nextBest;
      });
    }
  }, [mode]);

  useEffect(() => () => { void audioRef.current?.close(); }, []);

  const progress = Math.min(score / GOAL * 100, 100);
  const isPlaying = mode === 'running';

  return (
    <main className="page-shell">
      <div className="paper-grain" />
      <header className="topbar">
        <a className="brand" href="/" aria-label="Dino Rosita, inicio">
          <span className="brand-mark"><Heart size={17} fill="currentColor" /></span>
          <span><strong>DINO ROSITA</strong><small>un saltito de amor</small></span>
        </a>
        <div className="anniversary-chip"><span>03</span> meses de nosotras</div>
        <button className={`sound-button ${muted ? '' : 'sound-on'}`} onClick={() => setMuted((value) => !value)} aria-label={muted ? 'Activar sonidos' : 'Silenciar sonidos'}>
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          <span>{muted ? 'soniditos apagados' : 'soniditos encendidos'}</span>
        </button>
      </header>

      <section className="intro">
        <div className="intro-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> 3 meses, infinitos saltitos <span className="eyebrow-line" /></div>
          <h1>Feliz 3 meses<br /><em>mi amor</em><span className="title-heart">♡</span></h1>
          <p className="intro-note">Dino Rosita tiene una misión pequeñita:<br className="desktop-break" /> cruzar cada distancia para llegar a ti.</p>
          <div className="intro-doodle"><span>hecho con amor, desde lejos</span><span className="doodle-arrow">↘</span></div>
        </div>
        <div className="hero-art">
          <div className="sun-stamp"><span>mi lugar<br />favorito</span><Heart size={17} fill="currentColor" /></div>
          <div className="floating-heart heart-one">♥</div><div className="floating-heart heart-two">♡</div>
          <div className="dino-pedestal"><Dino /></div>
          <div className="puppy-wrap puppy-left"><Puppy style="pochacco" /><span>Pochacco</span></div>
          <div className="puppy-wrap puppy-right"><Puppy style="snoopy" /><span>Snoopy</span></div>
          <span className="hero-caption">Rosita va por ti <span>✿</span></span>
        </div>
      </section>

      <section className="game-section" aria-label="Juego Dino Rosita">
        <div className="game-heading">
          <div><span className="section-kicker">EL RETO MÁS TIERNO</span><h2>Un salto por cada <i>te amo.</i></h2></div>
          <div className="scoreboard">
            <div><span>MARCADOR</span><strong>{String(score).padStart(4, '0')}</strong></div>
            <div><span>MEJOR</span><strong>{String(best).padStart(4, '0')} <Heart size={13} fill="currentColor" /></strong></div>
            <div><span>RAZONES</span><strong>{String(reasons).padStart(2, '0')} <small>/ 10</small></strong></div>
          </div>
        </div>
        <div className={`game-frame ${isPlaying ? 'is-running' : ''} ${mode === 'won' ? 'is-won' : ''}`} ref={areaRef}>
          <div className="game-sky">
            <div className="sky-sun" />
            <div className="game-cloud cloud-a"><i /><i /><i /></div><div className="game-cloud cloud-b"><i /><i /><i /></div>
            <div className="distance-note">a un saltito de distancia <span>♡</span></div>
            <div className="game-sticker sticker-left">♡</div><div className="game-sticker sticker-right">✿</div>
            {obstacles.map((item) => <div key={item.id} className={`obstacle ${item.kind}`} style={{ left: `${item.x}%` }}>{item.kind === 'flower' ? <span>✿</span> : <span>☁</span>}</div>)}
            <div className={`runner ${ducking ? 'runner-duck' : ''}`} style={{ bottom: `${16 + jumpY}px` }}><Dino ducking={ducking} airborne={jumpY > 4} /></div>
            <div className="track"><div className="track-line" /><span>♡</span><span>✿</span><span>♡</span><span>✧</span><span>♡</span><span>✿</span></div>
            {(mode === 'ready' || mode === 'over' || mode === 'won') && <div className="game-overlay">
              <div className="overlay-card">
                <span className="overlay-kicker">{mode === 'over' ? 'UN TROPEZÓN, NO UN FINAL' : mode === 'won' ? 'LO LOGRASTE, MI AMOR' : 'LISTA PARA CORRER'}</span>
                <h3>{mode === 'over' ? '¡Rosita, arriba!' : mode === 'won' ? 'Tu carta ya te espera' : '¡Salta para descubrir razones por las que te amo!'}</h3>
                {mode === 'ready' && <p>Aunque la distancia nos separe hoy, mi corazón siempre salta hacia ti.</p>}
                {mode === 'ready' && <p className="goal-copy">Llega a 1,500 puntos para abrir tu carta sorpresa 🌷</p>}
                {mode === 'over' && <p>Un poquito más cerca de la sorpresa. Tu mejor: {best} puntos.</p>}
                {mode === 'won' && <p>Diez razones encontradas. Y una carta escrita con todo mi corazón.</p>}
                <button className="start-button" onClick={mode === 'won' ? () => document.getElementById('carta')?.scrollIntoView({ behavior: 'smooth' }) : start}>
                  {mode === 'ready' ? <><MoveUp size={17} /> Empezar a saltar</> : mode === 'over' ? <><RotateCcw size={16} /> Intentar de nuevo</> : <><Heart size={16} fill="currentColor" /> Leer mi carta</>}
                </button>
                <span className="button-hint">{mode === 'won' ? '♡ solo para ti ♡' : 'o presiona espacio para saltar'}</span>
              </div>
            </div>}
          </div>
        </div>
        <div className="game-meta">
          <div className="progress-wrap"><div className="progress-label"><span><Sparkles size={14} /> camino a tu carta</span><strong>{Math.floor(progress)}%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /><span className="progress-flower" style={{ left: `${progress}%` }}>✿</span></div><div className="progress-scale"><span>0</span><span>1,500 pts <Heart size={11} fill="currentColor" /></span></div></div>
          <div className="music-note"><Music2 size={15} /><div><strong>Química Mayor - Mon Laferte</strong><small>Audio no disponible aquí · soniditos locales opcionales</small></div></div>
        </div>
        <div className="control-row">
          <span className="control-title">CONTROLES</span>
          <div className="control-hint"><kbd>SPACE</kbd><span>o</span><kbd>↑</kbd><span>saltar</span></div>
          <div className="control-hint"><kbd>↓</kbd><span>o</span><kbd>S</kbd><span>agacharse</span></div>
          <div className="touch-controls">
            <button className="touch-control jump-control" onPointerDown={(event) => { event.preventDefault(); jump(); }} aria-label="Saltar"><MoveUp size={18} /><span>SALTAR</span></button>
            <button className="touch-control duck-control" onPointerDown={(event) => { event.preventDefault(); beginDuck(); }} onPointerUp={endDuck} onPointerLeave={endDuck} onPointerCancel={endDuck} aria-label="Agacharse"><MoveDown size={18} /><span>AGACHARSE</span></button>
          </div>
        </div>
      </section>

      <section className="reasons-section">
        <div className="reasons-heading"><span className="section-kicker">COSITAS QUE QUIERO QUE RECUERDES</span><h2>Pequeñas razones,<br /><i>un amor enorme.</i></h2></div>
        <div className="reason-list">
          <article className="reason-item"><span className="reason-number">01</span><span className="reason-heart">♡</span><p>Tu forma de hacer que hasta los días lejos se sientan cerquita.</p></article>
          <article className="reason-item"><span className="reason-number">02</span><span className="reason-heart">♡</span><p>La paz tan bonita que aparece cada vez que escucho tu voz.</p></article>
          <article className="reason-item"><span className="reason-number">03</span><span className="reason-heart">♡</span><p>Que contigo, hasta esperar nuestro abrazo se siente como un plan precioso.</p></article>
        </div>
        <div className="margin-note">y hay muchísimas más <span>→</span></div>
      </section>

      {mode === 'won' && <section className="letter-section" id="carta">
        <div className="letter-topline"><span>ABRIR CON MUCHO CUIDADO</span><span>✿ 03 · 03 · NOSOTRAS ✿</span></div>
        <div className="letter-paper">
          <div className="letter-flower">✿</div>
          <span className="letter-label">PARA MI PERSONA FAVORITA</span>
          <h2>Mi amor,</h2>
          <p>{LETTER}</p>
          <div className="letter-signoff">siempre tuya <span>♡</span></div>
        </div>
        <button className="again-link" onClick={() => { start(); window.scrollTo({ top: document.querySelector('.game-section')?.getBoundingClientRect().top ? window.scrollY + (document.querySelector('.game-section')?.getBoundingClientRect().top || 0) : 0, behavior: 'smooth' }); }}>Volver a jugar <RotateCcw size={14} /></button>
      </section>}

      <footer className="footer"><span>con amor, a través de cualquier distancia</span><div>ROSITA <Heart size={12} fill="currentColor" /> TÚ</div><span>nuestros primeros 3 meses · para siempre</span></footer>
    </main>
  );
}

export default App;