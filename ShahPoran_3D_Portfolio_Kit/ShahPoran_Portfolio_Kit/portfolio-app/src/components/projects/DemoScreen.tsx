import type { CSSProperties, ReactNode } from 'react';
import type { DemoScreenId } from '@/data/projects';

// Animated concept screens, drawn for this site from each project's name or README. Decorative: the whole
// screen is one labelled image for assistive tech, and the card around it always says "Concept screen".
// Motion is CSS only, so reduced motion (OS or site toggle) freezes each screen in its finished state.

const d = (i: number) => ({ '--d': i } as CSSProperties);

function Phone({ children, app }: { children: ReactNode; app: string }) {
  return (
    <div className={`demo demo-${app}`}>
      <div className="dev-phone">
        <div className="dev-notch" />
        <div className="dev-status"><span>9:41</span><span className="dev-signal" /></div>
        <div className="dev-screen">{children}</div>
      </div>
    </div>
  );
}

function Laptop({ children, app, title }: { children: ReactNode; app: string; title: string }) {
  return (
    <div className={`demo demo-${app}`}>
      <div className="dev-laptop">
        <div className="dev-browser">
          <span className="dev-dots"><i /><i /><i /></span>
          <span className="dev-url">{title}</span>
        </div>
        <div className="dev-screen">{children}</div>
      </div>
      <div className="dev-base" />
    </div>
  );
}

// Deterministic pattern for the ticket's QR-like code (not a scannable code).
const QR = Array.from({ length: 15 * 15 }, (_, i) => {
  const x = i % 15; const y = Math.floor(i / 15);
  const finder = (x < 4 && y < 4) || (x > 10 && y < 4) || (x < 4 && y > 10);
  return finder ? (x % 3 === 0 || y % 3 === 0 || (x % 11 === 1 && y % 11 === 1)) : (x * 7 + y * 11 + x * y) % 5 < 2;
});

const STATIONS = ['Uttara N', 'Pallabi', 'Agargaon', 'Farmgate', 'Shahbag', 'Motijheel'];

function Mrt() {
  return (
    <Laptop app="mrt" title="mrt-ticketing / buy">
      <div className="m-bar"><span className="m-logo">M</span><b>MRT Ticketing</b><span className="m-nav">Tickets<span>Fares</span><span>History</span></span></div>
      <div className="m-grid">
        <div className="m-card">
          <b>Buy a ticket</b>
          <span className="m-field"><small>From</small>Uttara North</span>
          <span className="m-field"><small>To</small>Motijheel</span>
          <span className="m-btn">Pay and get QR</span>
        </div>
        <div className="m-card m-ticket">
          <svg viewBox="0 0 15 15" className="m-qr">{QR.map((on, i) => on && <rect key={i} x={i % 15} y={Math.floor(i / 15)} width="1" height="1" />)}</svg>
          <span className="m-scan" />
          <small>Single journey, valid today</small>
        </div>
      </div>
      <div className="m-line">
        <span className="m-track" />
        {STATIONS.map((s, i) => <span key={s} className="m-stop" style={{ left: `${6 + i * 17.6}%` }}><i /><small>{s}</small></span>)}
        <span className="m-train" />
      </div>
    </Laptop>
  );
}

function MediHive() {
  const doses = [['08:00', 'Vitamin D', true], ['14:00', 'Antibiotic', true], ['21:00', 'Antacid', false]] as const;
  return (
    <Phone app="hive">
      <div className="p-head"><span className="p-logo hex" /> <b>MediHive</b></div>
      <div className="p-toast"><span className="p-bell" />Reminder: 14:00 dose</div>
      <small className="p-sub">Today</small>
      {doses.map(([t, n, done], i) => (
        <div key={t} className="p-row">
          <small>{t}</small><b>{n}</b>
          <span className={done ? 'p-check' : 'p-check p-todo'} style={d(i)} />
        </div>
      ))}
      <div className="p-stock"><small>Stock</small><span className="p-bar"><i /></span></div>
    </Phone>
  );
}

function BloodCamp() {
  const groups = [['A+', 0.82], ['A-', 0.3], ['B+', 0.9], ['B-', 0.25], ['O+', 0.95], ['O-', 0.35], ['AB+', 0.55], ['AB-', 0.18]] as const;
  return (
    <Laptop app="blood" title="blood-camp / dashboard">
      <div className="m-bar"><span className="m-logo b-drop-mini" /><b>Blood Camp</b><span className="m-nav">Camps<span>Donors</span><span>Stock</span></span></div>
      <div className="m-grid">
        <div className="m-card b-hero">
          <svg viewBox="0 0 40 52" className="b-drop" aria-hidden="true">
            <defs><clipPath id="demo-drop-clip"><path d="M20 2C20 2 3 22 3 33a17 17 0 0 0 34 0C37 22 20 2 20 2Z" /></clipPath></defs>
            <path d="M20 2C20 2 3 22 3 33a17 17 0 0 0 34 0C37 22 20 2 20 2Z" className="b-drop-shell" />
            <g clipPath="url(#demo-drop-clip)"><path className="b-wave" d="M-40 30 Q-30 26 -20 30 T0 30 T20 30 T40 30 T60 30 T80 30 V60 H-40Z" /></g>
          </svg>
          <b>Next camp</b><small>Sample data</small>
          <span className="m-btn">Register donor</span>
        </div>
        <div className="m-card b-stock">
          <b>Stock by group</b>
          {groups.map(([g, v], i) => (
            <span key={g} className="b-row"><small>{g}</small><span className="b-bar"><i style={{ ...d(i), transform: `scaleX(${v})` }} /></span></span>
          ))}
        </div>
      </div>
    </Laptop>
  );
}

function Agri() {
  return (
    <Phone app="agri">
      <div className="p-head"><span className="p-logo leaf" /> <b>Smart Agri</b></div>
      <div className="a-gauge">
        <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" className="a-ring-bg" /><circle cx="50" cy="50" r="40" className="a-ring" /></svg>
        <span><b>Soil</b><small>moisture</small></span>
      </div>
      <div className="a-tiles"><span><small>Temp</small><b>Sample</b></span><span><small>Humidity</small><b>Sample</b></span></div>
      <div className="a-pump"><b>Pump</b><span className="a-switch"><i /></span></div>
      <div className="a-drops"><i /><i /><i /></div>
    </Phone>
  );
}

function Nid() {
  const lines = ['$ ./nid_portal', '== NID System Online Portal ==', '1  Register citizen', '2  Search by NID number', '3  Update record', '0  Exit', 'Choose an option: 2'];
  return (
    <div className="demo demo-nid">
      <div className="dev-term">
        <div className="dev-browser"><span className="dev-dots"><i /><i /><i /></span><span className="dev-url">nid_portal (console)</span></div>
        <div className="t-body">
          {lines.map((l, i) => <span key={l} className="t-line" style={d(i)}>{l}</span>)}
          <span className="t-line t-caret" style={d(lines.length)}>Enter NID number: <i /></span>
        </div>
      </div>
    </div>
  );
}

function KuetApp() {
  return (
    <Phone app="kuet">
      <div className="p-head"><span className="p-logo" /> <b>KUET CSE</b></div>
      <small className="p-sub">Class now</small>
      <div className="k-radar"><i /><i /><span className="k-you" /></div>
      <b className="k-state">Inside class range</b>
      <span className="k-btn"><span className="k-finger" />Mark present</span>
      <div className="p-toast k-toast"><span className="p-bell" />New notice posted</div>
    </Phone>
  );
}

function MediNexus() {
  return (
    <Phone app="nexus">
      <div className="n-logo"><span /><b>MediNexus</b></div>
      <small className="p-sub">Continue as</small>
      <div className="n-role n-a"><span className="n-ico n-user" /><b>Patient</b></div>
      <div className="n-role n-b"><span className="n-ico n-doc" /><b>Doctor</b></div>
      <span className="k-btn">Sign in</span>
    </Phone>
  );
}

const SCREENS: Record<DemoScreenId, { el: () => ReactNode; label: string }> = {
  mrt: { el: Mrt, label: 'MRT ticketing concept: a ticket form, a ticket code and a line map with a moving train' },
  medihive: { el: MediHive, label: 'MediHive concept: a phone showing today’s medicine doses and a reminder' },
  bloodcamp: { el: BloodCamp, label: 'Blood Camp concept: a dashboard with a filling blood drop and stock by blood group' },
  agri: { el: Agri, label: 'Smart Agriculture concept: a phone with a soil moisture gauge and a pump switch' },
  nid: { el: Nid, label: 'NID portal concept: a console menu being typed out' },
  'kuet-app': { el: KuetApp, label: 'KUET CSE app concept: geo-attendance radar and a mark present button' },
  medinexus: { el: MediNexus, label: 'MediNexus concept: choosing between patient and doctor roles' },
};

export function DemoScreen({ screen }: { screen: DemoScreenId }) {
  const { el: Screen, label } = SCREENS[screen];
  return (
    <div className="demo-wrap" role="img" aria-label={label}>
      <div aria-hidden="true" className="contents"><Screen /></div>
    </div>
  );
}
