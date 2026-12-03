'use client';
import { useState } from 'react';
import { Smartphone, Laptop, Wrench, ArrowRight, ShieldCheck, Clock, Check, Info } from 'lucide-react';
const services = [
  { id: 'phone', name: 'Phone diagnosis', description: 'Screen, battery, charging or performance issues.', price: 299, Icon: Smartphone },
  { id: 'laptop', name: 'Laptop diagnosis', description: 'Power, hardware or performance issues.', price: 499, Icon: Laptop },
] as const;
export default function Home() {
  const [selected, setSelected] = useState<string>('');
  const service = services.find(s => s.id === selected);
  return <><header className="header"><div className="brand"><span className="brand-icon"><Wrench size={20}/></span>fixora<span>.</span></div><span className="tagline">Repair made simple</span></header>
  <main className="shell"><div className="intro"><p className="eyebrow">DEVICE CARE / 01</p><h1>Your device deserves<br className="desktop-break"/> a fresh start.</h1><p>Choose a diagnosis, find a convenient time and book with confidence.</p></div>
  <nav aria-label="Booking progress"><ol className="steps"><li aria-current="step"><b>01</b> Service</li><li><b>02</b> Appointment</li><li><b>03</b> Details</li></ol></nav>
  <div className="columns"><section className="panel"><fieldset><legend>What can we help you with?</legend><p className="muted">Choose the device you want us to take a look at.</p><div className="services">{services.map(({id,name,description,price,Icon}) => <label key={id} className={`service ${selected===id?'selected':''}`}><input type="radio" name="service" value={id} checked={selected===id} onChange={()=>setSelected(id)}/><div className="service-top"><Icon size={30} aria-hidden="true"/><span className="radio-mark">{selected===id&&<Check size={15}/>}</span></div><h2>{name}</h2><p>{description}</p><strong>₹{price}</strong><span className="duration"><Clock size={15}/> 30 minutes</span></label>)}</div></fieldset><p className="notice"><Info size={19} aria-hidden="true"/> Fixed diagnosis fee, not a final repair quote.</p></section>
  <aside className="panel summary" aria-label="Booking summary"><p className="eyebrow">YOUR VISIT</p><h2>Booking summary</h2><div aria-live="polite">{service?<><p>{service.name}</p><div className="total"><span>Diagnosis fee</span><strong>₹{service.price}</strong></div><p className="muted">30 minutes · No upfront payment</p></>:<p className="muted">Choose a service to see your visit details.</p>}</div><div className="trust"><ShieldCheck size={21}/><span>Free cancellation before your appointment.</span></div><button disabled title="Availability will be connected in D02–D04">Find appointments <ArrowRight size={18}/></button><p className="prototype">Design foundation only · Live availability not connected.</p></aside></div></main></>;
}
