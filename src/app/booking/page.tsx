'use client';
import Link from 'next/link';
import { SiteHeader } from '../../components/site-header';
import { useEffect, useRef, useState } from 'react';
import { CalendarDays, CheckCircle2, ShieldCheck, XCircle, ArrowLeft, Copy } from 'lucide-react';
import type { PrivateBooking } from '../../lib/booking';
import { slotDate,slotTime } from '../../lib/availability';
import { formatFee } from '../../lib/money';
import { tokenFromFragment } from '../../lib/private-link';

type State = {kind:'loading'} | {kind:'invalid'} | {kind:'error'} | {kind:'ready';booking:PrivateBooking};
async function request(token:string, cancel=false, signal?:AbortSignal) {
  const response=await fetch(cancel?'/api/bookings/cancel':'/api/bookings/private',{
    method:cancel?'POST':'GET',headers:{Authorization:'Bearer '+token},cache:'no-store',signal,
  });
  if(response.status===404) return {kind:'invalid'} as const;
  if(!response.ok) throw new Error(response.status===409?'This appointment has already started and cannot be cancelled.':'We could not complete your request. Please try again.');
  const result=await response.json() as {booking:PrivateBooking};
  return {kind:'ready',booking:result.booking} as const;
}
export default function BookingPage() {
  const [state,setState]=useState<State>({kind:'loading'});
  const [attempt,setAttempt]=useState(0);
  const [busy,setBusy]=useState(false);
  const [confirm,setConfirm]=useState(false);
  const [notice,setNotice]=useState('');
  const token=useRef<string|null>(null);
  const pending=useRef(false);
  const cancelHeading=useRef<HTMLHeadingElement>(null);
  const cancelButton=useRef<HTMLButtonElement>(null);
  const statusHeading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{if(confirm)cancelHeading.current?.focus();},[confirm]);
  useEffect(()=>{if(state.kind==='ready'||state.kind==='invalid'||state.kind==='error')statusHeading.current?.focus();},[state]);
  useEffect(()=>{
    let controller:AbortController;
    const load=()=>{
      controller?.abort();controller=new AbortController();
      const signal=controller.signal;
      token.current=tokenFromFragment(window.location.hash);
      if(!token.current){setState({kind:'invalid'});return;}
      setState({kind:'loading'});setConfirm(false);setNotice('');
      void request(token.current,false,signal).then(value=>{if(!signal.aborted)setState(value);}).catch(()=>{if(!signal.aborted)setState({kind:'error'});});
    };
    load();
    window.addEventListener('hashchange',load);
    return()=>{controller?.abort();window.removeEventListener('hashchange',load);};
  },[attempt]);
  async function cancel(){
    if(!token.current||pending.current)return;
    const credential=token.current;
    pending.current=true;setBusy(true);setNotice('');
    try{const result=await request(credential,true);if(token.current===credential){setState(result);setConfirm(false);setNotice(result.kind==='ready'?'Your appointment is cancelled.':'');}}
    catch(error){if(token.current===credential)setNotice(error instanceof Error?error.message:'Please try again.');}
    finally{pending.current=false;setBusy(false);}
  }
  const booking=state.kind==='ready'?state.booking:null;
  const slot=booking?{id:booking.slotId,startsAt:booking.startsAt,endsAt:booking.endsAt}:null;
  return <><SiteHeader privateView/>
    <main className="shell private-shell" id="main-content" tabIndex={-1}><Link className="back-action" href="/"><ArrowLeft size={17} aria-hidden="true"/> Book a diagnosis</Link>
      <div className="panel private-panel">
        {state.kind==='loading'&&<p role="status" className="state loading-state"><span className="loading-mark" aria-hidden="true"/> Loading your booking…</p>}
        {state.kind==='invalid'&&<><h1 ref={statusHeading} tabIndex={-1}>Booking link unavailable</h1><p>This link is incomplete or invalid. Reopen your original private booking link.</p></>}
        {state.kind==='error'&&<><h1 ref={statusHeading} tabIndex={-1}>We couldn’t load your booking</h1><p role="alert">Your saved booking may still be available.</p><button className="secondary-action" onClick={()=>setAttempt(n=>n+1)}>Try again</button></>}
        {booking&&slot&&<>
          <div role="status" className={`booking-status ${booking.status==='CANCELLED'?'cancelled':''}`}>{booking.status==='CONFIRMED'?<CheckCircle2 size={30}/>:<XCircle size={30}/>}<span>{booking.status==='CONFIRMED'?'Appointment confirmed':'Appointment cancelled'}</span></div>
          <h1 ref={statusHeading} tabIndex={-1}>{booking.status==='CONFIRMED'?'You’re booked.':'Your booking is cancelled.'}</h1><p className="confirmation-service">{booking.serviceName}</p>
          <p>{booking.status==='CONFIRMED'?'Bring your device to your scheduled diagnosis.':'Your appointment has been cancelled. No cancellation fee applies.'}</p>
          <div className="private-detail"><CalendarDays size={22} aria-hidden="true"/><div><strong>{slotDate(slot)}</strong><p>{slotTime(slot)} IST · {booking.durationMinutes} minutes</p></div></div>
          <dl className="private-facts"><div><dt>Customer</dt><dd>{booking.name}</dd></div><div><dt>Email</dt><dd>{booking.email}</dd></div><div><dt>Diagnosis fee</dt><dd>{formatFee(booking.pricePaise)}</dd></div></dl>
          <p className="muted">Fixed diagnosis fee, not a final repair quote. No payment collected.</p>
          <div className="private-link-panel"><h2>Save your private link</h2><p className="notice"><ShieldCheck size={20} aria-hidden="true"/> Keep this link private. Anyone with it can view or cancel this booking.</p>
          <button className="secondary-action copy-action" onClick={async()=>{try{await navigator.clipboard.writeText(window.location.href);setNotice('Private link copied.');}catch{setNotice('Copy the link from your browser address bar.');}}}><Copy size={16} aria-hidden="true"/> Copy private link</button></div>
          {booking.canCancel&&!confirm&&<button className="secondary-action danger-action" ref={cancelButton} onClick={()=>setConfirm(true)}>Cancel appointment</button>}
          {booking.canCancel&&confirm&&<section className="state"><h2 ref={cancelHeading} tabIndex={-1}>Cancel this appointment?</h2><p>Your time will be released for someone else. There is no fee.</p><button className="secondary-action danger-action" disabled={busy} onClick={cancel}>{busy?'Cancelling…':'Yes, cancel appointment'}</button><button className="back-action" disabled={busy} onClick={()=>{setConfirm(false);requestAnimationFrame(()=>cancelButton.current?.focus());}}>Keep appointment</button></section>}
          {booking.status==='CONFIRMED'&&!booking.canCancel&&<p className="muted">Online cancellation closes when the appointment starts.</p>}
          <button className="back-action" disabled={busy} onClick={()=>setAttempt(n=>n+1)}>Refresh booking status</button>
        </>}
        {notice&&<p role="status" className="state">{notice}</p>}
      </div>
    </main></>;
}
