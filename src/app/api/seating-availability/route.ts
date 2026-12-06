import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import { getClubSettings } from "@/lib/services/club-settings";
import { enforceRateLimit } from "@/lib/rate-limit";
import { rateLimitSubject } from "@/lib/http";
import { toErrorResponse } from "@/lib/errors";
import { addDaysToDateString, getClubNow } from "@/lib/utils/datetime";
import { LIMITS, SEATS, seatsClaimed, validateBooking, type Seat } from "@/lib/services/publiq-bookings/policy";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };
export async function GET(request: NextRequest) {
 try {
  if (process.env.CUSTOMER_BOOKINGS_ENABLED !== "true") return NextResponse.json({error:"Online booking is not enabled."},{status:503,headers});
  const seat=request.nextUrl.searchParams.get("seat");
  if (!seat || !SEATS.includes(seat as Seat) || LIMITS[seat as Seat] === null) return NextResponse.json({error:"Choose an available online space."},{status:400,headers});
  await enforceRateLimit({key:`seating-availability:${rateLimitSubject(request.headers)}`,limit:240,windowMs:300000});
  const settings=await getClubSettings(), now=new Date(), today=getClubNow(now,settings.timezone).date;
  const first=addDaysToDateString(today,-1), last=addDaysToDateString(today,60);
  const db=(await connectToDatabase()).connection.db!;
  const occupied=await db.collection("publiq_night_claims").find({seat:{$in:seatsClaimed(seat as Seat)},night:{$gte:first,$lte:last}},{projection:{_id:0,night:1}}).toArray();
  const booked=new Set(occupied.map(x=>x.night));
  const times=["21:00","21:30","22:00","22:30","23:00","23:30","00:00","00:30","01:00","01:30","02:00","02:30","03:00","03:30"];
  const nights=Array.from({length:62},(_,i)=>{
   const date=addDaysToDateString(first,i);
   const eligible=times.some(time=>{try {validateBooking({seat:seat as Seat,night:date,time,guests:1,name:"Test",mobile:"09171234567",requestId:"00000000-0000-4000-8000-000000000000"},settings,now);return true;}catch{return false;}});
   return {date,status:!eligible?"unavailable":booked.has(date)?"booked":"available"};
  });
  return NextResponse.json({seat,nights},{headers});
 }catch(error){return toErrorResponse(error,"seating.availability");}
}
