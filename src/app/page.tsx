'use client';
import { useEffect, useRef, useState } from 'react';
import { Smartphone, Laptop, Wrench, ArrowRight, ArrowLeft, ShieldCheck, Clock, Check, Info, CalendarDays, RefreshCw } from 'lucide-react';
import { type Service, type Slot, slotDate, slotTime } from '../lib/availability';
import { formatFee } from '../lib/money';

type Load<T> = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: T };
async function read<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', signal });
  if (!response.ok) throw new Error('Request failed');
  return response.json() as Promise<T>;
}
export default function Home() {
  const [services, setServices] = useState<Load<Service[]>>({ status: 'loading' });
  const [slots, setSlots] = useState<Load<Slot[]>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState('');
  const [slotId, setSlotId] = useState<number | null>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const slotRequest = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    read<{ services: Service[] }>('/api/services', controller.signal)
      .then(result => { if (!controller.signal.aborted) setServices({ status: 'ready', data: result.services }); })
      .catch(() => { if (!controller.signal.aborted) setServices({ status: 'error' }); });
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => () => slotRequest.current?.abort(), []);
  useEffect(() => { if (step === 2) heading.current?.focus(); }, [step]);
  const service = services.status === 'ready' ? services.data.find(s => s.id === selected) : undefined;
  const slot = slots.status === 'ready' ? slots.data.find(s => s.id === slotId) : undefined;
  const grouped = new Map<string, Slot[]>();
  if (slots.status === 'ready') for (const item of slots.data) {
    const date = slotDate(item);
    grouped.set(date, [...(grouped.get(date) ?? []), item]);
  }
  function loadSlots() {
    slotRequest.current?.abort();
    const controller = new AbortController();
    slotRequest.current = controller;
    setSlots({ status: 'loading' });
    setSlotId(null);
    read<{ slots: Slot[] }>('/api/slots', controller.signal)
      .then(result => { if (!controller.signal.aborted) setSlots({ status: 'ready', data: result.slots }); })
      .catch(() => { if (!controller.signal.aborted) setSlots({ status: 'error' }); });
  }
  function showAppointments() { setStep(2); loadSlots(); }
  return <>
    <header className="header"><div className="brand"><span className="brand-icon"><Wrench size={20} aria-hidden="true"/></span>fixora<span>.</span></div><span className="tagline">Repair made simple</span></header>
    <main className="shell">
      <div className="intro"><p className="eyebrow">DEVICE CARE / 0{step}</p><h1>Your device deserves<br className="desktop-break"/> a fresh start.</h1><p>Choose a diagnosis, find a convenient time and book with confidence.</p></div>
      <nav aria-label="Booking progress"><ol className="steps"><li aria-current={step===1?'step':undefined}><b>{step===2?<Check size={14}/>: '01'}</b> Service</li><li aria-current={step===2?'step':undefined}><b>02</b> Appointment</li><li><b>03</b> Details</li></ol></nav>
      <div className="columns">
        <section className="panel">
          {step===1 ? <>
            <fieldset><legend>What can we help you with?</legend><p className="muted">Choose the device you want us to take a look at.</p>
              {services.status==='loading' && <div className="state" role="status">Loading diagnosis services…</div>}
              {services.status==='error' && <div className="state"><p role="alert">We couldn’t load our services. Please try again.</p><button className="secondary-action" onClick={()=>{setServices({status:'loading'});setAttempt(n=>n+1);}}>Try again <RefreshCw size={16}/></button></div>}
              {services.status==='ready' && (services.data.length ? <div className="services">{services.data.map(item=>{
                const Icon = item.id==='phone'?Smartphone:Laptop;
                return <label key={item.id} className={`service ${selected===item.id?'selected':''}`}><input type="radio" name="service" value={item.id} checked={selected===item.id} onChange={()=>{setSelected(item.id);setSlotId(null);}}/><div className="service-top"><Icon size={30} aria-hidden="true"/><span className="radio-mark" aria-hidden="true">{selected===item.id&&<Check size={15}/>}</span></div><span className="service-name">{item.name}</span><span className="service-description">{item.description}</span><strong>{formatFee(item.pricePaise)}</strong><span className="duration"><Clock size={15} aria-hidden="true"/> {item.durationMinutes} minutes</span></label>;
              })}</div> : <div className="state" role="status">No diagnosis services are available right now.</div>)}
            </fieldset><p className="notice"><Info size={19} aria-hidden="true"/> Fixed diagnosis fee, not a final repair quote.</p>
          </> : <>
            <button className="back-action" onClick={()=>{slotRequest.current?.abort();setStep(1);}}><ArrowLeft size={17}/> Change service</button>
            <h2 className="section-heading" tabIndex={-1} ref={heading}>When works for you?</h2>
            <p className="muted">Choose an available 30-minute visit. All times are India Standard Time (IST).</p>
            {slots.status==='loading' && <div className="state" role="status">Checking available appointments…</div>}
            {slots.status==='error' && <div className="state"><p role="alert">We couldn’t check availability. Your service choice is saved on this page.</p><button className="secondary-action" onClick={loadSlots}>Try again <RefreshCw size={16}/></button></div>}
            {slots.status==='ready' && (slots.data.length===0 ? <div className="state"><CalendarDays size={32} aria-hidden="true"/><h3>No appointments available</h3><p>All upcoming visits are currently taken. Check again for cancellations.</p><button className="secondary-action" onClick={loadSlots}>Refresh availability <RefreshCw size={16}/></button></div> : <>
              {[...grouped].map(([date,items])=><fieldset className="slot-group" key={date}><legend>{date}</legend><div className="slot-grid">{items.map(item=><label className={`slot-option ${slotId===item.id?'selected':''}`} key={item.id}><input type="radio" name="slot" checked={slotId===item.id} onChange={()=>setSlotId(item.id)}/><span>{slotTime(item)}</span>{slotId===item.id&&<Check size={16} aria-hidden="true"/>}</label>)}</div></fieldset>)}
              <button className="back-action refresh-action" onClick={loadSlots}><RefreshCw size={16}/> Refresh availability</button>
            </>)}
          </>}
        </section>
        <aside className="panel summary" aria-label="Booking summary"><p className="eyebrow">YOUR VISIT</p><h2>Booking summary</h2><div aria-live="polite">{service?<><p>{service.name}</p><div className="total"><span>Diagnosis fee</span><strong>{formatFee(service.pricePaise)}</strong></div><p className="muted">{service.durationMinutes} minutes · No upfront payment</p>{slot&&<div className="summary-slot"><CalendarDays size={20} aria-hidden="true"/><div><strong>{slotDate(slot)}</strong><p>{slotTime(slot)} IST</p></div></div>}</>:<p className="muted">Choose a service to see your visit details.</p>}</div><div className="trust"><ShieldCheck size={21} aria-hidden="true"/><span>Free cancellation before your appointment.</span></div>
          {step===1?<button disabled={!service} onClick={showAppointments}>Find appointments <ArrowRight size={18}/></button>:<><button disabled>Continue to details <ArrowRight size={18}/></button><p className="prototype">Booking submission is not enabled in this development version. Selecting a time does not reserve it.</p></>}
        </aside>
      </div>
    </main>
  </>;
}
