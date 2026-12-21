import {db} from '@/db';
import {journeys} from '@/db/schema';
import {eq} from 'drizzle-orm';
import {NextRequest,NextResponse} from 'next/server';
import {allowed} from '../../world';
function key(req:NextRequest){
 const id=req.cookies.get('journey')?.value;
 return id && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)?id:undefined;
}
export async function GET(req:NextRequest){
 const id=key(req);
 const row=id?(await db.select({state:journeys.state,saved:journeys.saved}).from(journeys).where(eq(journeys.id,id)))[0]:null;
 return NextResponse.json(row??null,{headers:{'Cache-Control':'no-store'}});
}
export async function POST(req:NextRequest){
 if(!req.headers.get('content-type')?.startsWith('application/json'))return new Response(null,{status:400});
 const {x,y,level,stage,coins,bag,found,muted,peace}=await req.json().catch(()=>null)??{};
 const list=(a:unknown,max:number)=>Array.isArray(a)&&a.length<=max&&a.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=999);
 if(!Number.isFinite(x)||!Number.isFinite(y)||!allowed(x,y)||![0,1,2,5,6,8,11,14,20,21,22].includes(stage)||!list([level,coins],2)||!list(bag,3)||bag.length!==3||!list(found,11)||typeof peace!=='boolean'||typeof muted!=='boolean')return new Response(null,{status:400});
 const id=key(req)??crypto.randomUUID(),state={x,y,level,stage,coins,bag,found,muted,peace},saved=new Date();
 await db.insert(journeys).values({id,state,saved}).onConflictDoUpdate({target:journeys.id,set:{state,saved}});
 const res=NextResponse.json({saved});
 res.cookies.set('journey',id,{httpOnly:true,sameSite:'lax',maxAge:31536000,path:'/'});
 return res;
}
