'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { BookingInput, BookingReceipt } from '../lib/booking';
import { prepareSubmission, contactErrors, type PendingSubmission } from '../lib/submission';
import { readPending, savePending, clearPending } from '../lib/pending-storage';
import { privateBookingLink } from '../lib/private-link';
import { Smartphone, Laptop, ArrowLeft, ShieldCheck, Clock, Check, Info, CalendarDays, RefreshCw } from 'lucide-react';
import { type Service, type Slot, slotDate, slotTime } from '../lib/availability';
import { formatFee } from '../lib/money';
import { SiteHeader } from '../components/site-header';
import { BookingProgress } from '../components/booking-progress';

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
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name,setName]=useState('');
  const [email,setEmail]=useState('');
  const [errors,setErrors]=useState<Record<string,string>>({});
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [uncertain,setUncertain]=useState(false);
  const pending=useRef<PendingSubmission|null>(null);
  const [restored,setRestored]=useState<PendingSubmission|null>(null);
  const [storageReady,setStorageReady]=useState(false);
  const [storageError,setStorageError]=useState(false);
  const recoveryHeading=useRef<HTMLHeadingElement>(null);
  const firstStepHeading=useRef<HTMLHeadingElement>(null);
  const previousStep=useRef(1);
  useEffect(()=>{
    const timer=window.setTimeout(()=>{
      try {
        const saved=readPending(window.sessionStorage);
        if(saved){pending.current=saved;setRestored(saved);}
      } catch {setStorageError(true);}
      finally {setStorageReady(true);}
    },0);
    return()=>window.clearTimeout(timer);
  },[]);
  useEffect(()=>{if(restored)recoveryHeading.current?.focus();},[restored]);
  const inFlight=useRef(false);
  const formRef=useRef<HTMLFormElement>(null);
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
  useEffect(() => { if(previousStep.current!==step){(step===1?firstStepHeading.current:heading.current)?.focus();previousStep.current=step;} }, [step]);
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
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(inFlight.current||!service||!slot) return;
    const validation=contactErrors(name,email);
    setErrors(validation);
    if(Object.keys(validation).length) {
      formRef.current?.querySelector<HTMLInputElement>('[name="'+Object.keys(validation)[0]+'"]')?.focus();
      return;
    }
    const input:BookingInput={serviceId:service.id as BookingInput['serviceId'],slotId:slot.id,name:name.trim(),email:email.trim()};
    await send(input);
  }
  function resolvePending() {
    clearPending(window.sessionStorage);
    pending.current=null;setRestored(null);setUncertain(false);
  }
  async function send(input:BookingInput) {
    if(inFlight.current||!storageReady||storageError)return;
    inFlight.current=true;setBusy(true);setNotice('');
    try {
      const submission=prepareSubmission(input,pending.current,()=>crypto.randomUUID());
      try {savePending(window.sessionStorage,submission);}
      catch {setNotice('This browser could not save your retry details. No new request was sent. Enable session storage and try again.');return;}
      pending.current=submission;
      const response=await fetch('/api/bookings',{signal:AbortSignal.timeout(15000),method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':submission.key},body:JSON.stringify(submission.input),cache:'no-store'});
      const result=await response.json() as {booking?:BookingReceipt;error?:{code:string;message:string;fields?:Record<string,string>}};
      if((response.status===201||response.status===200)&&result.booking?.privateToken) {
        try {clearPending(window.sessionStorage);} catch { /* same-key replay remains safe */ }
        window.location.replace(privateBookingLink(window.location.origin,result.booking.privateToken));
        return;
      }
      if(response.status===409&&result.error?.code==='SLOT_UNAVAILABLE') {
        resolvePending();
        setSelected(input.serviceId);setName(input.name);setEmail(input.email);
        setNotice('That time is no longer available. Your name and email are saved here — choose another appointment.');
        showAppointments();return;
      }
      if(response.status===400&&result.error?.code==='VALIDATION_ERROR') {
        resolvePending();setErrors(result.error.fields??{});
        setSelected(input.serviceId);setName(input.name);setEmail(input.email);setNotice('Please check your booking details and choose an appointment again.');showAppointments();return;
      }
      // A definitive service failure on a new attempt can be safely corrected.
      if(response.status===409&&result.error?.code==='SERVICE_UNAVAILABLE') {
        resolvePending();setStep(1);setSelected('');setServices({status:'loading'});setAttempt(n=>n+1);
        setName(input.name);setEmail(input.email);setNotice('This service is no longer available. Please choose another.');return;
      }
      setUncertain(true);
      setNotice('We could not verify whether your booking was saved. Retry this same request before changing your details.');
    } catch {
      setUncertain(true);
      setNotice('The connection was interrupted. Your booking may have been saved. Retry the same request to check safely.');
    } finally {inFlight.current=false;setBusy(false);}
  }
  if(!storageReady||restored||storageError)return <>
    <SiteHeader />
    <main className="shell private-shell" id="main-content" tabIndex={-1}>
      <section className="panel" aria-busy={busy||!storageReady}>
        {!storageReady?<p role="status">Checking for an interrupted booking…</p>:storageError?<><h1>Booking recovery unavailable</h1><p role="alert">We could not read saved retry details. No new booking has been sent. Check browser session storage and reload this page.</p></>:restored&&<>
          <h1 ref={recoveryHeading} tabIndex={-1}>Finish your previous booking</h1>
          <p>We saved your last request in this tab. Retry to check whether it was confirmed; we will not create a duplicate.</p>
          <p className="muted">{restored.input.serviceId==='phone'?'Phone diagnosis':'Laptop diagnosis'}</p>
          {notice&&<p className="state recovery-notice" role="alert">{notice}</p>}
          <button className="primary-action" disabled={busy} onClick={()=>send(restored.input)}>{busy?'Checking booking…':'Retry confirmation'}</button>
        </>}
      </section>
    </main>
  </>;
  return <>
    <SiteHeader />
    <main className="shell" id="main-content" tabIndex={-1}>
      <div className="intro">
        <div><p className="eyebrow"><span className="eyebrow-dot" /> DEVICE CARE, MADE SIMPLE</p>
          <h1>{step===1?<>A fresh start for<br className="desktop-break"/> your device.</>:step===2?'Make time for a fix.':'One last detail.'}</h1>
          <p>{step===1?'Book a professional diagnosis in three simple steps. Clear fees, no upfront payment.':step===2?'Pick a convenient time before sharing any personal details.':'Review your visit and confirm with just your name and email.'}</p>
        </div>
        <div className="visit-stamp"><div className="stamp-icon"><Clock size={25} aria-hidden="true"/></div><div><strong>30-minute visits</strong><span>Fixed diagnostic fees</span></div></div>
      </div>
      <BookingProgress step={step}/>
      <div className={`columns booking-step-${step}`}>
        <section className="panel journey-panel">
          {notice&&<div className="state recovery-notice" role="alert">{notice}</div>}
          {step===1 ? <>
            <h2 className="section-heading" ref={firstStepHeading} tabIndex={-1} id="service-heading">What can we help you with?</h2><fieldset aria-labelledby="service-heading"><p className="muted">Choose the device you want us to take a look at.</p>
              {services.status==='loading' && <div className="state loading-state" role="status"><span className="loading-mark" aria-hidden="true"/> Loading diagnosis services…</div>}
              {services.status==='error' && <div className="state"><p role="alert">We couldn’t load our services. Please try again.</p><button className="secondary-action" onClick={()=>{setServices({status:'loading'});setAttempt(n=>n+1);}}>Try again <RefreshCw size={16} aria-hidden="true"/></button></div>}
              {services.status==='ready' && (services.data.length ? <div className="services">{services.data.map(item=>{
                const Icon = item.id==='phone'?Smartphone:Laptop;
                return <label key={item.id} className={`service ${selected===item.id?'selected':''}`}><input type="radio" name="service" value={item.id} checked={selected===item.id} onChange={()=>{setSelected(item.id);setSlotId(null);}}/><div className="service-top"><span className="device-icon"><Icon size={32} strokeWidth={1.6} aria-hidden="true"/></span><span className="radio-mark" aria-hidden="true">{selected===item.id&&<Check size={15}/>}</span></div><span className="service-name">{item.name}</span><span className="service-description">{item.description}</span><span className="fee-caption">Diagnostic fee</span><strong>{formatFee(item.pricePaise)}</strong><span className="duration"><Clock size={15} aria-hidden="true"/> {item.durationMinutes} minutes</span></label>;
              })}</div> : <div className="state" role="status">No diagnosis services are available right now.</div>)}
            </fieldset><p className="notice fee-notice"><Info size={19} aria-hidden="true"/> Fixed diagnosis fee, not a final repair quote.</p>
          </> : step===2 ? <>
            <button className="back-action" onClick={()=>{slotRequest.current?.abort();setStep(1);}}><ArrowLeft size={17} aria-hidden="true"/> Change service</button>
            <h2 className="section-heading" tabIndex={-1} ref={heading}>When works for you?</h2>
            <p className="muted">Choose an available 30-minute visit. All times are India Standard Time (IST).</p>
            {slots.status==='loading' && <div className="state loading-state" role="status"><span className="loading-mark" aria-hidden="true"/> Checking available appointments…</div>}
            {slots.status==='error' && <div className="state"><p role="alert">We couldn’t check availability. Your service choice is saved on this page.</p><button className="secondary-action" onClick={loadSlots}>Try again <RefreshCw size={16} aria-hidden="true"/></button></div>}
            {slots.status==='ready' && (slots.data.length===0 ? <div className="state"><CalendarDays size={32} aria-hidden="true"/><h3>No appointments available</h3><p>All upcoming visits are currently taken. Check again for cancellations.</p><button className="secondary-action" onClick={loadSlots}>Refresh availability <RefreshCw size={16} aria-hidden="true"/></button></div> : <>
              {[...grouped].map(([date,items])=><fieldset className="slot-group" key={date}><legend><CalendarDays size={17} aria-hidden="true"/> {date}</legend><div className="slot-grid">{items.map(item=><label className={`slot-option ${slotId===item.id?'selected':''}`} key={item.id}><input type="radio" name="slot" aria-label={date+' '+slotTime(item)+' IST'} checked={slotId===item.id} onChange={()=>{setSlotId(item.id);setNotice('');}}/><span>{slotTime(item)}</span>{slotId===item.id&&<Check size={16} aria-hidden="true"/>}</label>)}</div></fieldset>)}
              <button className="back-action refresh-action" onClick={loadSlots}><RefreshCw size={16} aria-hidden="true"/> Refresh availability</button>
            </>)}
          </> : <>
            <button className="back-action" disabled={busy||uncertain} onClick={()=>{setNotice('');setStep(2);}}><ArrowLeft size={17} aria-hidden="true"/> Change appointment</button>
            <h2 className="section-heading" tabIndex={-1} ref={heading}>Who is the appointment for?</h2>
            <p className="muted">Just two details to confirm your visit. No account or payment needed.</p>
            <form id="contact-form" ref={formRef} onSubmit={submit} noValidate className="contact-form" aria-busy={busy}>
              <div className="field"><label htmlFor="customer-name">Full name</label><input id="customer-name" name="name" autoComplete="name" required maxLength={100} value={name} disabled={busy||uncertain} onChange={e=>{setName(e.target.value);setErrors(old=>({...old,name:''}));}} aria-invalid={!!errors.name} aria-describedby={errors.name?'name-error':undefined}/>{errors.name&&<p id="name-error" className="field-error">{errors.name}</p>}</div>
              <div className="field"><label htmlFor="customer-email">Email address</label><input id="customer-email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} disabled={busy||uncertain} onChange={e=>{setEmail(e.target.value);setErrors(old=>({...old,email:''}));}} aria-invalid={!!errors.email} aria-describedby={errors.email?'email-error':'email-help'}/>{errors.email?<p id="email-error" className="field-error">{errors.email}</p>:<p id="email-help" className="muted">Saved with your appointment. This demo does not send emails.</p>}</div>
              <div className="notice"><ShieldCheck size={20} aria-hidden="true"/> After confirmation, save your private booking link to view or cancel your visit.</div>
            </form>
          </>}
        </section>
        <aside className="panel summary" aria-label="Booking summary"><p className="eyebrow">YOUR VISIT</p><h2>Booking summary</h2><div className="summary-rule" aria-hidden="true"/><div aria-live="polite">{service?<><p className="summary-service">{service.name}</p><div className="total"><span>Diagnosis fee</span><strong>{formatFee(service.pricePaise)}</strong></div><p className="muted">{service.durationMinutes} minutes · No upfront payment</p>{slot&&<div className="summary-slot"><CalendarDays size={20} aria-hidden="true"/><div><strong>{slotDate(slot)}</strong><p>{slotTime(slot)} IST</p></div></div>}</>:<div className="summary-empty"><CalendarDays size={27} aria-hidden="true"/><p>Choose a service to see your visit details.</p></div>}</div><div className="trust"><ShieldCheck size={21} aria-hidden="true"/><span>Free cancellation before your appointment.</span></div>

        </aside>
        <div className="booking-actions" aria-label="Booking actions">
          <div className="action-summary" aria-hidden="true">{service?<><strong>{formatFee(service.pricePaise)}</strong><span>{slot?slotTime(slot)+' IST':service.durationMinutes+' minutes'}</span></>:<span>Choose a diagnosis</span>}</div>
          <div className="action-controls">{step===1?<button className="primary-action" disabled={!service} onClick={()=>{setNotice('');showAppointments();}}>Find appointments</button>:step===2?<><button className="primary-action" disabled={!slot} onClick={()=>{setNotice('');setStep(3);}}>Continue to details</button><p className="action-hint">Your time is reserved only after confirmation.</p></>:<><button className="primary-action" type="submit" form="contact-form" disabled={busy||!slot||!service||!storageReady||storageError}>{busy?'Confirming…':uncertain?'Retry confirmation':'Confirm appointment'}</button><p className="action-hint" role="status">{busy?'Checking your appointment and saving your booking.':uncertain?'Retrying uses the same request key; it will not duplicate your booking.':'No payment is collected when you book.'}</p></>}</div>
        </div>
      </div>
      <footer className="page-footer"><span>Fixora · Device diagnosis</span><span>Appointments in India Standard Time</span></footer>
    </main>
  </>;
}
