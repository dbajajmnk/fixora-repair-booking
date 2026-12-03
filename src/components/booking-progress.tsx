import { Check } from 'lucide-react';
const steps = ['Service', 'Appointment', 'Details'] as const;
export function BookingProgress({ step }: { step: 1 | 2 | 3 }) {
  return <nav aria-label="Booking progress"><ol className="steps">
    {steps.map((label,index)=><li key={label} aria-current={step===index+1?'step':undefined} className={step>index+1?'complete':undefined}>
      <b aria-hidden="true">{step>index+1?<Check size={15}/>:String(index+1).padStart(2,'0')}</b>
      <span>{label}{step>index+1&&<span className="sr-only"> completed</span>}</span>
    </li>)}
  </ol></nav>;
}
