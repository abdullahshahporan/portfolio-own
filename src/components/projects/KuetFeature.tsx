'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { routineSample as R } from '@/data/featured';
import { checkBooking, type Booking } from '@/lib/routine';
import { TabList, TabPanel } from '@/components/ui/Tabs';

// KUET CSE Automation as one system with three clients. The repository has no routine or room screenshots, so
// every view here is a concept screen with sample data, labelled as such. The rule is the real one from the
// README: the routine builder blocks a room that already has a class. Placing the class on the web tab updates
// the app and TV tabs, because all three read one database.

type View = 'web' | 'mobile' | 'tv';
const VIEWS = [
  { id: 'web', label: 'Web portal' },
  { id: 'mobile', label: 'Mobile app' },
  { id: 'tv', label: 'TV display' },
] as const;

const BOOKED: readonly string[] = R.booked;
const isBooked = (room: string, time: string) => BOOKED.includes(`${room}@${time}`);
const nameOf = (room: string | null) => R.rooms.find((r) => r.id === room)?.name ?? '';

const MESSAGE: Record<Booking, (room: string) => string> = {
  none: () => 'Pick a room. The builder checks for a clash before it saves.',
  clash: (room) => `Clash: ${room} already has a class at ${R.time}, so the builder blocks it. Try another room.`,
  placed: (room) => `Saved: ${R.course} is in ${room}. The app and the TV display read the same row.`,
};
const CELL = { free: 'Free', booked: 'Booked', clash: 'Clash', placed: R.course } as const;

function Portal({ base, room, status, onRoom }: { base: string; room: string | null; status: Booking; onRoom: (id: string) => void }) {
  return (
    <div className="screen">
      <p className="screen-bar"><span>Routine builder</span><span className="faint">{R.day}</span></p>
      <div className="screen-body">
        <table className="routine">
          <caption className="sr-only">Sample routine for {R.day}, rooms by time</caption>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Time</span></th>
              {R.rooms.map((r) => <th key={r.id} scope="col">{r.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {R.times.map((t) => (
              <tr key={t}>
                <th scope="row" className="mono">{t}</th>
                {R.rooms.map((r) => {
                  const here = room === r.id && t === R.time;
                  const state = here ? (isBooked(r.id, t) ? 'clash' : 'placed') : isBooked(r.id, t) ? 'booked' : 'free';
                  return <td key={r.id} data-state={state}>{CELL[state]}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <fieldset className="room-pick">
          <legend>Place {R.course} at {R.time} in</legend>
          <div className="seg">
            {R.rooms.map((r) => (
              <label key={r.id} className="seg-btn">
                <input type="radio" className="sr-only" name={`${base}-room`} value={r.id} checked={room === r.id} onChange={() => onRoom(r.id)} />
                <span>{r.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p role="status" className="room-status" data-state={status}>{MESSAGE[status](nameOf(room))}</p>
      </div>
    </div>
  );
}

function Phone({ placed }: { placed: string | null }) {
  return (
    <div className="k-phone">
      <span className="k-notch" aria-hidden="true" />
      <p className="k-day">{R.day}</p>
      <div className="k-class" data-state={placed ? 'placed' : 'pending'}>
        <span className="mono">{R.time}</span>
        <strong>{R.course}</strong>
        <span>{placed ?? 'Room not set yet'}</span>
      </div>
      <p className="k-hint">{placed ? 'Updated from the portal.' : 'Place the class on the Web portal tab.'}</p>
      <span className="k-pill" aria-hidden="true">Book a room</span>
    </div>
  );
}

function Tv({ placed }: { placed: string | null }) {
  return (
    <div className="k-tv-wrap">
      <div className="k-tv">
        <p className="k-tv-head"><span>Rooms at {R.time}</span><span className="mono">{R.day}</span></p>
        <ul>
          {R.rooms.map((r) => {
            const mine = placed === r.name;
            const state = mine ? 'placed' : isBooked(r.id, R.time) ? 'booked' : 'free';
            return (
              <li key={r.id} data-state={state}>
                <span>{r.name}</span><span>{mine ? R.course : state === 'booked' ? 'In use' : 'Free'}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <span className="k-stand" aria-hidden="true" />
    </div>
  );
}

export function KuetFeature() {
  const base = useId();
  const [view, setView] = useState<View>('web');
  const [room, setRoom] = useState<string | null>(null);
  const status = checkBooking(BOOKED, room, R.time);
  const placed = status === 'placed' ? nameOf(room) : null;

  return (
    <article className="panel feature" aria-labelledby={`${base}-title`}>
      <div className="feature-head">
        <h3 id={`${base}-title`} className="feature-title">KUET CSE Automation</h3>
        <p className="muted">One database behind a web portal, a Flutter app and a TV display for department monitors.</p>
      </div>
      <div className="feature-bar">
        <TabList label="Client" base={base} tabs={VIEWS} value={view} onChange={setView} />
        <span className="badge badge-pending">Concept screen, sample data</span>
      </div>
      <div className="feature-stage">
        <TabPanel base={base} id="web" value={view} className="feature-view">
          <Portal base={base} room={room} status={status} onRoom={setRoom} />
        </TabPanel>
        <TabPanel base={base} id="mobile" value={view} className="feature-view feature-view-center"><Phone placed={placed} /></TabPanel>
        <TabPanel base={base} id="tv" value={view} className="feature-view feature-view-center"><Tv placed={placed} /></TabPanel>
      </div>
      <p className="muted text-[0.95rem]">
        <strong className="text-fg">One database.</strong> The portal, the app and the TV display all read and write the same
        Supabase PostgreSQL rows.
      </p>
      <div className="feature-actions">
        <Link href="/projects/kuet-cse-automation-web-portal" className="btn btn-primary">View system</Link>
        <Link href="/projects/kuet-cse-automation-mobile-app" className="text-link">Mobile app case study</Link>
      </div>
    </article>
  );
}
