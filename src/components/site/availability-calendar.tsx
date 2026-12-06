"use client";
import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Night = {date:string; status:"available" | "booked" | "unavailable"};
const monthName = (month:string) => new Intl.DateTimeFormat("en-PH", {month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(`${month}-01T12:00:00Z`));
const dateName = (date:string) => new Intl.DateTimeFormat("en-PH", {weekday:"long",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"}).format(new Date(`${date}T12:00:00Z`));

export function AvailabilityCalendar({nights,selected,onSelect}:{nights:Night[];selected:string;onSelect:(date:string)=>void}) {
 const months=Array.from(new Set(nights.map(n=>n.date.slice(0,7))));
 const [month,setMonth]=React.useState(()=> (nights.find(n=>n.status==="available")?.date ?? nights[0]?.date ?? "").slice(0,7));
 const index=months.indexOf(month);
 React.useEffect(()=>{if(index===-1)setMonth((nights.find(n=>n.status==="available")?.date ?? nights[0]?.date ?? "").slice(0,7));},[index,nights]);
 if(index<0)return null;
 const first=new Date(`${month}-01T12:00:00Z`), offset=first.getUTCDay(), count=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
 const map=new Map(nights.map(n=>[n.date,n]));
 return <div className="mt-4 rounded-lg border border-line bg-background p-3 sm:p-5" aria-label="Booking calendar">
  <div className="flex items-center justify-between gap-3">
   <button type="button" disabled={index===0} onClick={()=>setMonth(months[index-1]!)} aria-label="Previous month" className="inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-line text-foreground disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-gold"><ChevronLeft className="size-5" aria-hidden /></button>
   <h4 aria-live="polite" className="text-center font-display text-xl">{monthName(month)}</h4>
   <button type="button" disabled={index===months.length-1} onClick={()=>setMonth(months[index+1]!)} aria-label="Next month" className="inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-line text-foreground disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-gold"><ChevronRight className="size-5" aria-hidden /></button>
  </div>
  <div className="mt-4 grid grid-cols-7 text-center" aria-hidden="true">{["S","M","T","W","T","F","S"].map((d,i)=><span key={i} className="py-2 text-xs font-medium text-muted">{d}</span>)}</div>
  <div className="grid grid-cols-7" role="group" aria-label={`${monthName(month)} nights`}>
   {Array.from({length:offset},(_,i)=><span key={`empty-${i}`} />)}
   {Array.from({length:count},(_,i)=>{const number=i+1,date=`${month}-${String(number).padStart(2,"0")}`,day=map.get(date),status=day?.status ?? "unavailable",active=selected===date;return <button type="button" key={date} disabled={status!=="available"} aria-label={`${dateName(date)}, ${status}`} aria-pressed={active} onClick={()=>onSelect(date)} className={`relative mx-auto flex min-h-11 w-full max-w-12 flex-col items-center justify-center rounded-md text-sm focus-visible:outline-2 focus-visible:outline-gold ${active?"bg-gold font-semibold text-background":status==="available"?"text-foreground hover:bg-gold/10":"text-muted/60"}`}><span className={status!=="available"?"line-through":""}>{number}</span>{status!=="available"?<span aria-hidden="true" className="absolute right-0 top-0 text-[10px] leading-none">❌</span>:null}</button>})}
  </div>
  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3 text-xs text-muted"><span>Tap a date to select</span><span><span aria-hidden="true">❌</span> Booked or unavailable</span></div>
  {selected?<p className="mt-3 text-sm text-foreground">Selected: <strong>{dateName(selected)}</strong></p>:null}
 </div>;
}
