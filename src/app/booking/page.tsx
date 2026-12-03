'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SiteHeader } from '../../components/site-header';
import { useEffect, useRef, useState } from 'react';
import { CalendarDays, CheckCircle2, ShieldCheck, XCircle, ArrowLeft, Copy, X, CalendarX, Home } from 'lucide-react';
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
  const [modal,setModal]=useState<'confirm'|'success'|null>(null);
  const [cancelError,setCancelError]=useState('');
  const router=useRouter();
  const [copyFeedback,setCopyFeedback]=useState<'idle'|'copied'|'failed'>('idle');
  const copyTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const copyAttempt=useRef(0);
  useEffect(()=>()=>{copyAttempt.current++;if(copyTimer.current)clearTimeout(copyTimer.current);},[]);
  const token=useRef<string|null>(null);
  const pending=useRef(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const safeAction=useRef<HTMLButtonElement>(null);
  const successAction=useRef<HTMLButtonElement>(null);
  const cancelButton=useRef<HTMLButtonElement>(null);
  const statusHeading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    const element=dialog.current;
    if(!element)return;
    if(modal){if(!element.open)element.showModal();(modal==='confirm'?safeAction.current:successAction.current)?.focus();}
    else if(element.open)element.close();
  },[modal]);
  useEffect(()=>{if(!modal&&(state.kind==='ready'||state.kind==='invalid'||state.kind==='error'))statusHeading.current?.focus();},[state,modal]);
  useEffect(()=>{
    let controller:AbortController;
    const load=()=>{
      controller?.abort();controller=new AbortController();
      const signal=controller.signal;
      token.current=tokenFromFragment(window.location.hash);
      setModal(null);setCancelError('');copyAttempt.current++;if(copyTimer.current)clearTimeout(copyTimer.current);setCopyFeedback('idle');
      if(!token.current){setState({kind:'invalid'});return;}
      setState({kind:'loading'});
      void request(token.current,false,signal).then(value=>{if(!signal.aborted)setState(value);}).catch(()=>{if(!signal.aborted)setState({kind:'error'});});
    };
    load();
    window.addEventListener('hashchange',load);
    return()=>{controller?.abort();window.removeEventListener('hashchange',load);};
  },[attempt]);
  async function copyLink(){
    const attempt=++copyAttempt.current;
    if(copyTimer.current)clearTimeout(copyTimer.current);
    setCopyFeedback('idle');
    try{
      await navigator.clipboard.writeText(window.location.href);
      if(attempt!==copyAttempt.current)return;
      setCopyFeedback('copied');
      copyTimer.current=setTimeout(()=>{if(attempt===copyAttempt.current)setCopyFeedback('idle');},2500);
    }catch{
      if(attempt===copyAttempt.current)setCopyFeedback('failed');
    }
  }
  function dismiss(){
    if(pending.current)return;
    const previous=modal;
    setModal(null);setCancelError('');
    requestAnimationFrame(()=>{if(previous==='confirm')cancelButton.current?.focus();else statusHeading.current?.focus();});
  }
  async function cancel(){
    if(!token.current||pending.current)return;
    const credential=token.current;
    pending.current=true;setBusy(true);setCancelError('');copyAttempt.current++;if(copyTimer.current)clearTimeout(copyTimer.current);setCopyFeedback('idle');
    try{
      const result=await request(credential,true,AbortSignal.timeout(15000));
      if(token.current===credential){setState(result);setModal(result.kind==='ready'&&result.booking.status==='CANCELLED'?'success':null);}
    }catch{if(token.current===credential)setCancelError('We could not confirm the cancellation. Retry safely, or keep this page and refresh the booking status.');}
    finally{pending.current=false;setBusy(false);}
  }
  const booking=state.kind==='ready'?state.booking:null;
  const slot=booking?{id:booking.slotId,startsAt:booking.startsAt,endsAt:booking.endsAt}:null;
  return <><SiteHeader privateView/>
    <main className={`shell private-shell ${booking?'management-shell':''}`} id="main-content" tabIndex={-1}><Link className="back-action" href="/"><ArrowLeft size={17} aria-hidden="true"/> Back to home</Link>
      <div className={booking?'management-grid':'panel private-panel'}>
        {state.kind==='loading'&&<p role="status" className="state loading-state"><span className="loading-mark" aria-hidden="true"/> Loading your booking…</p>}
        {state.kind==='invalid'&&<><h1 ref={statusHeading} tabIndex={-1}>Booking link unavailable</h1><p>This link is incomplete or invalid. Reopen your original private booking link.</p></>}
        {state.kind==='error'&&<><h1 ref={statusHeading} tabIndex={-1}>We couldn’t load your booking</h1><p role="alert">Your saved booking may still be available.</p><button className="secondary-action" onClick={()=>setAttempt(n=>n+1)}>Try again</button></>}
        {booking&&slot&&<>
          <section className="panel private-panel management-details" aria-labelledby="booking-heading">
          <div role="status" className={`booking-status ${booking.status==='CANCELLED'?'cancelled':''}`}>{booking.status==='CONFIRMED'?<CheckCircle2 size={30}/>:<XCircle size={30}/>}<span>{booking.status==='CONFIRMED'?'Appointment confirmed':'Appointment cancelled'}</span></div>
          <h1 id="booking-heading" ref={statusHeading} tabIndex={-1}>{booking.status==='CONFIRMED'?'You’re booked.':'Your booking is cancelled.'}</h1><p className="confirmation-service">{booking.serviceName}</p>
          <p>{booking.status==='CONFIRMED'?'Bring your device to your scheduled diagnosis.':'Your appointment has been cancelled. No cancellation fee applies.'}</p>
          <div className="private-detail"><CalendarDays size={22} aria-hidden="true"/><div><strong>{slotDate(slot)}</strong><p>{slotTime(slot)} IST · {booking.durationMinutes} minutes</p></div></div>
          <dl className="private-facts"><div><dt>Customer</dt><dd>{booking.name}</dd></div><div><dt>Email</dt><dd>{booking.email}</dd></div></dl>
          </section>
          <aside className="panel private-panel management-summary" aria-labelledby="management-summary-heading">
          {booking.status==='CANCELLED'?<>
            <p className="eyebrow">YOUR APPOINTMENT</p><h2 id="management-summary-heading">Cancellation summary</h2>
            <div className="management-fee"><span>Cancellation charges</span><strong>{formatFee(0)}</strong></div>
            <div className="cancellation-receipt"><CheckCircle2 size={22} aria-hidden="true"/><div><strong>Appointment released</strong><p>No payment was collected. You can book another diagnosis whenever you need one.</p></div></div>
            <p className="muted">Original diagnosis fee: {formatFee(booking.pricePaise)}.</p>
            <div className="management-actions cancelled-actions"><Link className="primary-action home-action" href="/"><Home size={18} aria-hidden="true"/> Return to home</Link></div>
          </>:<>
            <p className="eyebrow">YOUR VISIT</p><h2 id="management-summary-heading">Booking summary</h2>
            <div className="management-fee"><span>Diagnosis fee</span><strong>{formatFee(booking.pricePaise)}</strong></div>
            <p className="muted">Fixed diagnosis fee, not a final repair quote. No payment collected.</p>
            <div className="private-link-panel"><h2>Save your private link</h2><p className="notice"><ShieldCheck size={20} aria-hidden="true"/> Keep this link private. Anyone with it can view or cancel this booking.</p>
            <button className="primary-action copy-action" aria-label="Copy private link" onClick={copyLink}>{copyFeedback==='copied'?<CheckCircle2 size={16} aria-hidden="true"/>:<Copy size={16} aria-hidden="true"/>}{copyFeedback==='copied'?'Link copied':'Copy private link'}</button>
            <span role="status" className="sr-only">{copyFeedback==='copied'?'Private link copied.':''}</span>
            {copyFeedback==='failed'&&<p role="alert" className="copy-fallback">Could not copy automatically. Copy the link from your browser address bar.</p>}</div>
            <div className="management-actions">
              {booking.canCancel&&<button className="secondary-action danger-action" ref={cancelButton} disabled={busy} onClick={()=>{setCancelError('');setModal('confirm');}}>Cancel appointment</button>}
              {!booking.canCancel&&<p className="muted">Online cancellation closes when the appointment starts.</p>}
              <button className="back-action" disabled={busy} onClick={()=>setAttempt(n=>n+1)}>Refresh booking status</button>
            </div>
          </>}
          </aside>
        </>}
      </div>
      <dialog ref={dialog} className="booking-dialog" aria-labelledby="dialog-title" aria-describedby="dialog-description" onCancel={event=>{event.preventDefault();dismiss();}}>
        {modal==='confirm'&&booking&&slot?<>
          <div className="dialog-top"><span className="dialog-icon warning-icon"><CalendarX size={28} aria-hidden="true"/></span><button className="dialog-close" aria-label="Close cancellation confirmation" disabled={busy} onClick={dismiss}><X size={22} aria-hidden="true"/></button></div>
          <h2 id="dialog-title">Cancel your appointment?</h2>
          <p id="dialog-description">Your appointment will be released for another customer. No cancellation charges apply.</p>
          <div className="dialog-visit"><strong>{booking.serviceName}</strong><span>{slotDate(slot)} · {slotTime(slot)} IST</span></div>
          {cancelError&&<p role="alert" className="dialog-error">{cancelError}</p>}
          <div className="dialog-actions" aria-busy={busy}><button ref={safeAction} className="secondary-action" disabled={busy} onClick={dismiss}>Keep my appointment</button><button className="primary-action dialog-destructive" disabled={busy} onClick={cancel}>{busy?'Cancelling…':'Yes, cancel appointment'}</button></div>
          {busy&&<p role="status" className="muted">Confirming cancellation…</p>}
        </>:modal==='success'?<>
          <span className="dialog-icon success-icon"><CheckCircle2 size={34} aria-hidden="true"/></span>
          <h2 id="dialog-title">Appointment cancelled</h2>
          <p id="dialog-description">Your appointment has been successfully cancelled. No cancellation charges apply. You can book another diagnosis whenever you need one.</p>
          <div className="dialog-actions"><button ref={successAction} className="primary-action" onClick={()=>router.replace('/')}><Home size={18} aria-hidden="true"/> Return to home</button><button className="secondary-action" onClick={dismiss}>View cancelled booking</button></div>
        </>:null}
      </dialog>
    </main></>;
}
