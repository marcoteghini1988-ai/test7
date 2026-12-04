// Separate committed off-turn reactions from the main animation lane. Engine
// events remain unchanged; only a public T17 reveal can open this interval.
// Its chosen hand card appears only after the reveal and confirmed play.
export function splitImmediateCounterVisualPhases(events=[]){
 const ordinary=[],reactions=[];let open=null;
 for(const e of events){
  if(e?.kind==='counter-effect'&&e.family==='T17'&&e.phase==='reveal'&&e.afterHit&&!e.privateTo){
   if(open){ordinary.push(...open.events);open=null;}
   open={reveal:e,events:[]};continue;
  }
  if(open&&e?.kind==='counter-effect'&&e.family==='T17'&&e.phase==='apply'&&e.afterHit&&!e.privateTo){
   reactions.push({reveal:open.reveal,events:open.events,confirmed:e});open=null;continue;
  }
  if(open)open.events.push(e);else ordinary.push(e);
 }
 // Negated/rejected reveals never reveal a selected hand card and retain their
 // ordinary trap cancellation effects. This also handles malformed input.
 if(open)ordinary.push(open.reveal,...open.events);
 return {ordinary,reactions};
}
