import { useEffect, useMemo, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

type Status = 'available'|'reserved'|'occupied';
interface Reservation {
  id: string;
  table: number;
  guestName: string;
  phone: string;
  partySize: number;
  dateTime: string;
  notes?: string;
}

export default function Home() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>({ table: '', guestName: '', phone: '', partySize: '', dateTime: '', notes: '' });

  useEffect(() => { fetch('/api/reservations').then(r=>r.json()).then(setReservations); }, []);

  const tables = useMemo(()=>Array.from({length: 12}, (_,i)=>i+1),[]);
  const statusOf = (t:number): Status => reservations.find(r=>r.table===t) ? 'reserved' : 'available';

  const addReservation = async () => {
    const newRes: Reservation = {
      id: uuidv4(),
      table: Number(form.table),
      guestName: String(form.guestName || '').trim(),
      phone: String(form.phone || ''),
      partySize: Number(form.partySize || 1),
      dateTime: String(form.dateTime || ''),
      notes: String(form.notes||'')
    };
    await fetch('/api/reservations',{method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(newRes)});
    setReservations(prev=>[...prev,newRes]);
    setShowForm(false);
  };

  const removeReservation = async (id:string) => {
    await fetch(`/api/reservations?id=${id}`,{method:'DELETE'});
    setReservations(prev=>prev.filter(r=>r.id!==id));
  };

  const badge = (st:Status) => st==='available' ? 'badge badge-available' : st==='reserved' ? 'badge badge-reserved' : 'badge badge-occupied';

  return (
    <div className="min-h-screen">
      {/* Glow background blobs */}
      <div className="bg-blobs">
        <div className="blob b1"></div>
        <div className="blob b2"></div>
        <div className="blob b3"></div>
      </div>

      <header className="max-w-6xl mx-auto pt-10 px-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight drop-shadow">🍷 Table Management</h1>
          <button className="btn" onClick={()=>{ setForm({ table:'', guestName:'', phone:'', partySize:'', dateTime:'', notes:'' }); setShowForm(true);} }>➕ New reservation</button>
        </div>
        <p className="opacity-80 mt-3 text-sm md:text-base">Visual floor, instant updates, walk‑ins — demo с JSON‑хранилищем.</p>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map(table=>{
            const st = statusOf(table);
            const res = reservations.find(r=>r.table===table);
            return (
              <div key={table} className="table-card">
                <div className="relative z-10">
                  <div className={`${badge(st)} mb-3`}>{st === 'available' ? 'Available' : 'Reserved'}</div>
                  <h2 className="text-3xl font-bold mb-1">Table {table}</h2>
                  <p className="opacity-80 mb-4 text-sm">{st==='available' ? 'Free for walk‑ins' : `For ${res?.guestName}`}</p>

                  <div className="flex gap-2">
                    {st==='available' ? (
                      <button className="btn" onClick={()=>{ setForm({ table, guestName:'', phone:'', partySize:2, dateTime:new Date().toISOString().slice(0,16), notes:'' }); setShowForm(true); }}>
                        Reserve
                      </button>
                    ) : (
                      <button className="btn-secondary px-4 py-2 rounded-lg" onClick={()=> res && removeReservation(res.id)}>Cancel</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        <section className="mt-12">
          <h3 className="text-2xl font-bold mb-4">📋 Current Reservations</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {reservations.length===0 && <div className="opacity-70">No reservations yet.</div>}
            {reservations.map(r=>(
              <div key={r.id} className="table-card">
                <div className="relative z-10 flex justify-between items-center">
                  <div>
                    <div className="text-lg font-semibold">Table {r.table} — {r.guestName}</div>
                    <div className="opacity-80 text-sm">{r.partySize} guests • {new Date(r.dateTime).toLocaleString()}</div>
                  </div>
                  <button className="btn-secondary" onClick={()=>removeReservation(r.id)}>🗑 Remove</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Modal */}
      {showForm && (
        <div className="modal-backdrop flex items-center justify-center">
          <div className="modal w-[92vw] max-w-md">
            <h2 className="text-xl font-bold mb-4">New reservation</h2>
            <div className="space-y-3">
              <input className="input" placeholder="Guest name" value={form.guestName} onChange={e=>setForm({...form,guestName:e.target.value})}/>
              <input className="input" placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
              <input className="input" placeholder="Party size" type="number" value={form.partySize} onChange={e=>setForm({...form,partySize:e.target.value})}/>
              <input className="input" placeholder="Date & time" type="datetime-local" value={form.dateTime} onChange={e=>setForm({...form,dateTime:e.target.value})}/>
              <textarea className="input" placeholder="Notes" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/>
            </div>
            <div className="flex gap-3 mt-5">
              <button className="btn" onClick={addReservation}>💾 Save</button>
              <button className="btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
