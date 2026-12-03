const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const assert = require('node:assert/strict');
const { mkdir,writeFile } = require('node:fs/promises');
const base='http://127.0.0.1:3000';
const out='/tmp/fixora-visuals';
async function visible(locator){await locator.waitFor({state:'visible'});}
async function click(page,name){await page.getByRole('button',{name,exact:true}).click();}
async function audit(page,label){
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 assert.deepEqual(result.violations.map(v=>v.id),[],label+' accessibility violations');
}
async function actionVisible(page,name){const b=page.getByRole('button',{name,exact:true});await visible(b);assert.ok(await b.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;}),'Primary action must be in mobile viewport');}
async function width(page){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');}
async function captureState(page,label){
 for(const w of [390,1440]){
  await page.setViewportSize({width:w,height:900});await width(page);await audit(page,label+' '+w);
  await page.screenshot({path:out+'/'+label+'-'+w+'.png',fullPage:true});
 }
 await page.setViewportSize({width:390,height:844});
}
function unavailable(route){return route.fulfill({status:503,contentType:'application/json',body:'{"error":{"code":"TEMPORARILY_UNAVAILABLE"}}'});}
async function publicRecovery(context){
 const page=await context.newPage();
 try{
  let release;const gate=new Promise(resolve=>{release=resolve;});
  await page.route('**/api/services',async route=>{await gate;await unavailable(route);});
  await page.goto(base);await visible(page.getByText('Loading diagnosis services…'));await captureState(page,'service-loading');
  release();await visible(page.getByRole('alert').filter({hasText:'We couldn’t load our services'}));await captureState(page,'service-error');
  await page.unroute('**/api/services');
  await page.route('**/api/services',route=>route.fulfill({json:{services:[]}}));
  await click(page,'Try again');await visible(page.getByText('No diagnosis services are available right now.'));
  assert.ok(await page.getByRole('button',{name:'Find appointments'}).isDisabled());await captureState(page,'service-empty');
  await page.unroute('**/api/services');await page.reload();await visible(page.locator('.service').first());
  await page.locator('.service').first().click();
  let releaseSlots;const slotGate=new Promise(resolve=>{releaseSlots=resolve;});
  await page.route('**/api/slots',async route=>{await slotGate;await unavailable(route);});
  await click(page,'Find appointments');await visible(page.getByText('Checking available appointments…'));await captureState(page,'slot-loading');
  releaseSlots();await visible(page.getByRole('alert').filter({hasText:'We couldn’t check availability'}));await captureState(page,'slot-error');
  assert.ok(await page.getByRole('button',{name:'Continue to details'}).isDisabled());await page.unroute('**/api/slots');
  await page.route('**/api/slots',route=>route.fulfill({json:{slots:[],timezone:'Asia/Kolkata'}}));
  await click(page,'Try again');await visible(page.getByRole('heading',{name:'No appointments available'}));await captureState(page,'slot-empty');
  await page.unroute('**/api/slots');await click(page,'Refresh availability');await visible(page.locator('.slot-option').first());
  await details(page);assert.ok(await page.getByRole('button',{name:'Confirm appointment'}).isEnabled());
  console.log('Public loading, error, empty and recovery checks passed');
 }finally{await page.close();}
}
async function privateRecovery(context,link){
 const page=await context.newPage();
 try{
  await page.goto(base+'/booking');await visible(page.getByRole('heading',{name:'Booking link unavailable'}));await captureState(page,'private-invalid');
  let release;const gate=new Promise(resolve=>{release=resolve;});
  await page.route('**/api/bookings/private',async route=>{await gate;await unavailable(route);});
  await page.goto(link);await visible(page.getByText('Loading your booking…'));await captureState(page,'private-loading');
  release();await visible(page.getByRole('heading',{name:'We couldn’t load your booking'}));await captureState(page,'private-error');
  await page.unroute('**/api/bookings/private');await click(page,'Try again');await visible(page.getByRole('heading',{name:'You’re booked.'}));
  console.log('Private loading, invalid, error and recovery checks passed');
 }finally{await page.close();}
}
async function cancelledState(page){
 await visible(page.getByRole('heading',{name:'Cancellation summary'}));
 assert.equal(await page.locator('.management-fee strong').textContent(),'₹0');
 for(const name of ['Copy private link','Refresh booking status','Cancel appointment'])assert.equal(await page.getByRole('button',{name,exact:true}).count(),0,name+' must not appear on cancelled receipt');
 assert.equal(await page.getByRole('heading',{name:'Save your private link'}).count(),0);
 await visible(page.getByRole('link',{name:'Return to home',exact:true}));
}
async function managementLayout(page,state){
 if(state==='cancelled')await cancelledState(page);
 else {await visible(page.getByRole('button',{name:'Copy private link'}));await visible(page.getByRole('button',{name:'Refresh booking status'}));}
 for(const w of [320,390,768,1024,1440]){
  await page.setViewportSize({width:w,height:900});await width(page);
  const layout=await page.evaluate(()=>{const left=document.querySelector('.management-details').getBoundingClientRect();const right=document.querySelector('.management-summary').getBoundingClientRect();return {sideBySide:right.left>=left.right-1,stacked:right.top>=left.bottom-1};});
  assert.ok(w>850?layout.sideBySide:layout.stacked,'Expected management layout at '+w);
  if(w===1440&&state==='confirmed'){await page.evaluate(()=>scrollTo(0,0));await actionVisible(page,'Cancel appointment');}
  if(w===390||w===1440){await audit(page,state+' '+w);await page.screenshot({path:out+'/'+state+'-'+w+'.png',fullPage:true});}
 }
 await page.setViewportSize({width:390,height:844});
}
const focusBlue='rgb(23, 106, 176)',selectedGreen='rgb(40, 102, 78)',errorRed='rgb(155, 48, 40)';
async function perimeter(locator,colour){
 const state=await locator.evaluate(el=>{const css=getComputedStyle(el);return {border:css.borderTopColor,width:css.borderTopWidth,outline:css.outlineStyle,shadow:css.boxShadow};});
 assert.equal(state.border,colour,'Interaction border colour');
 assert.equal(state.width,'2px','Shared border width');
 assert.equal(state.outline,'none','No separate outer outline');
 return state;
}
async function keyboardPerimeter(page,locator){
 await page.keyboard.press('Tab');await locator.focus();
 assert.ok(await locator.evaluate(el=>el.matches(':focus-visible')),'Keyboard modality');
 const state=await perimeter(locator,focusBlue);
 assert.ok(state.shadow.includes(focusBlue)&&state.shadow.includes('inset'),'Contiguous focus emphasis');
}
async function selectionStyle(page,card,radio){
 await card.click();assert.ok(await radio.isChecked());
 assert.equal((await perimeter(card,selectedGreen)).shadow,'none','Pointer selection has one perimeter');
 await page.keyboard.press('Tab');await radio.focus();
 const state=await perimeter(card,focusBlue);
 assert.ok(state.shadow.includes(focusBlue)&&state.shadow.includes('inset'),'Keyboard focus remains visible');
 assert.ok(await radio.isChecked(),'Focus does not change selection');
 await radio.evaluate(el=>el.blur());
 assert.equal((await perimeter(card,selectedGreen)).shadow,'none','Blur restores selected perimeter');
}
async function primaryStyle(page,name){
 const button=page.getByRole('button',{name,exact:true});
 assert.equal(await button.locator('svg').count(),0,'Primary action has no decorative arrow');
 assert.ok(await button.evaluate(el=>el.classList.contains('primary-action')),'Shared primary action style required');
}
async function service(page,kind='phone'){
 await page.goto(base);await visible(page.locator('.service').filter({has:page.locator('input[name=service][value='+kind+']')}));
 await page.locator('input[name=service][value='+kind+']').focus();
 await page.keyboard.press('Space');
 await click(page,'Find appointments');await visible(page.locator('.slot-option').first());
}
async function details(page){
 await page.locator('.slot-option').first().click();await click(page,'Continue to details');
 await page.getByLabel('Full name').fill('Demo Customer');await page.getByLabel('Email address').fill('demo@example.test');
}
async function cancel(page){
 await click(page,'Cancel appointment');await visible(page.getByRole('dialog',{name:'Cancel your appointment?'}));await click(page,'Yes, cancel appointment');
 await visible(page.getByRole('dialog',{name:'Appointment cancelled'}));await click(page,'View cancelled booking');
 await visible(page.getByRole('heading',{name:'Your booking is cancelled.'}));
}
(async()=>{
 if(process.env.CI!=='true')throw Error('Run this destructive fixture suite only in isolated CI');
 await mkdir(out,{recursive:true});const browser=await chromium.launch();
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await publicRecovery(context);
 const page=await context.newPage();
 page.on('response',async response=>{if(new URL(response.url()).pathname==='/api/bookings'&&response.request().method()==='POST'){console.log('Browser booking POST status:',response.status());if(response.status()>=400){try{const data=await response.json();console.log('Browser booking error code:',String(data.error?.code??'UNKNOWN').replace(/[^A-Z_]/g,''));}catch{}}}});
 await page.goto(base);await visible(page.locator('.service').first());
 for(const w of [320,375,390,768,1024,1440]){
  await page.setViewportSize({width:w,height:900});await width(page);
  const columns=await page.locator('.services').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
  assert.equal(columns,w<=850?1:2,'Service card columns must match viewport');
  await page.screenshot({path:out+'/service-'+w+'.png',fullPage:true});
 }
 await page.setViewportSize({width:390,height:844});await keyboardPerimeter(page,page.getByRole('link',{name:'Fixora home'}));await actionVisible(page,'Find appointments');await primaryStyle(page,'Find appointments');await selectionStyle(page,page.locator('.service').first(),page.locator('input[name=service]').first());await keyboardPerimeter(page,page.getByRole('button',{name:'Find appointments'}));await audit(page,'service');console.log('Service responsive and axe checks passed');
 await service(page);await actionVisible(page,'Continue to details');await primaryStyle(page,'Continue to details');await selectionStyle(page,page.locator('.slot-option').first(),page.locator('input[name=slot]').first());await keyboardPerimeter(page,page.getByRole('button',{name:'Change service'}));await keyboardPerimeter(page,page.getByRole('button',{name:'Continue to details'}));await audit(page,'appointments');console.log('Appointment axe check passed');await width(page);
 await page.screenshot({path:out+'/appointments.png',fullPage:true});
 await page.locator('.slot-option').first().click();await click(page,'Continue to details');
 await click(page,'Confirm appointment');await visible(page.getByText('Enter a name of 1–100 characters.'));
 const nameField=page.getByLabel('Full name'),emailField=page.getByLabel('Email address');
 assert.ok(await nameField.evaluate(el=>el===document.activeElement),'Validation focuses first invalid field');
 for(const field of [nameField,emailField]){
   assert.equal(await field.getAttribute('aria-invalid'),'true');
   assert.ok(await field.evaluate(el=>getComputedStyle(el).borderTopColor==='rgb(155, 48, 40)'));
   assert.equal(await field.evaluate(el=>getComputedStyle(el).outlineStyle),'none','No separate input outline');
 }
 await page.keyboard.press('Tab');
 assert.ok(await emailField.evaluate(el=>el===document.activeElement),'Keyboard reaches email');
 assert.ok(await emailField.evaluate(el=>getComputedStyle(el).backgroundColor==='rgb(255, 246, 244)'),'Focused invalid input has distinct fill');
 assert.ok((await perimeter(emailField,errorRed)).shadow.includes(errorRed),'Invalid focus uses contiguous red emphasis');
 await page.screenshot({path:out+'/details-validation.png',fullPage:true});
 await nameField.fill('Demo Customer');
 assert.ok(await nameField.evaluate(el=>getComputedStyle(el).borderTopColor==='rgb(23, 106, 176)'),'Valid focused input has single focus border');
 assert.equal(await nameField.evaluate(el=>getComputedStyle(el).outlineStyle),'none');

 await page.getByLabel('Full name').fill('Demo Customer');await page.getByLabel('Email address').fill('demo@example.test');
 // Simulated short viewport: scrolling must expose focused fields above the fixed action dock.
 await page.setViewportSize({width:390,height:560});
 for(const field of [nameField,emailField]){
  await field.focus();
  await field.evaluate(el=>el.scrollIntoView({block:'center'}));
  assert.ok(await field.evaluate(el=>{const r=el.getBoundingClientRect();const dock=document.querySelector('.booking-actions').getBoundingClientRect();return r.top>=0&&r.bottom<=dock.top;}),'Focused field can be revealed above action dock');
 }
 await actionVisible(page,'Confirm appointment');
 await page.setViewportSize({width:390,height:844});
 await keyboardPerimeter(page,nameField);await keyboardPerimeter(page,emailField);await keyboardPerimeter(page,page.getByRole('button',{name:'Confirm appointment'}));
 await actionVisible(page,'Confirm appointment');await primaryStyle(page,'Confirm appointment');await audit(page,'details');console.log('Details axe check passed');await width(page);await page.screenshot({path:out+'/details.png',fullPage:true});
 const navigation=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {domContentLoadedMs:Math.round(n.domContentLoadedEventEnd),loadMs:Math.round(n.loadEventEnd),responseStartMs:Math.round(n.responseStart),transferBytes:n.transferSize};});
 const submitStarted=performance.now();
 const [created]=await Promise.all([page.waitForResponse(res=>new URL(res.url()).pathname==='/api/bookings'&&res.request().method()==='POST'),click(page,'Confirm appointment')]);assert.equal(created.status(),201,'Browser happy-path booking response');await visible(page.getByRole('heading',{name:'You’re booked.'}));
 const confirmationMs=Math.round(performance.now()-submitStarted);
 await writeFile(out+'/performance.json',JSON.stringify({environment:'CI Chromium, production build, loopback; single sample, not field Core Web Vitals',navigation,confirmationMs},null,2));console.log('Observed timing sample:',JSON.stringify({navigation,confirmationMs}));
 const link=page.url();assert.ok(new URL(link).hash.length>40);
 await managementLayout(page,'confirmed');
 await keyboardPerimeter(page,page.getByRole('button',{name:'Copy private link'}));await keyboardPerimeter(page,page.getByRole('button',{name:'Refresh booking status'}));await keyboardPerimeter(page,page.getByRole('button',{name:'Cancel appointment'}));await keyboardPerimeter(page,page.getByRole('link',{name:'Back to home'}));
 await privateRecovery(context,link);
 // Deterministic clipboard failure/success; no private credential is logged.
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('Clipboard unavailable');}}}));
 await click(page,'Copy private link');await visible(page.getByRole('alert').filter({hasText:'Could not copy automatically'}));
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{if(value!==window.location.href)throw Error('Unexpected clipboard value');}}}));
 const copyButton=page.getByRole('button',{name:'Copy private link',exact:true});
 const summaryHeight=await page.locator('.management-summary').evaluate(el=>el.getBoundingClientRect().height);
 await click(page,'Copy private link');await visible(copyButton.getByText('Link copied',{exact:true}));
 const copiedHeight=await page.locator('.management-summary').evaluate(el=>el.getBoundingClientRect().height);
 assert.ok(copiedHeight<=summaryHeight,'Copy success must not add a persistent panel');
 await visible(copyButton.getByText('Copy private link',{exact:true}));
 assert.equal(await page.getByRole('alert').filter({hasText:'Could not copy automatically'}).count(),0);

 await page.reload();await visible(page.getByRole('heading',{name:'You’re booked.'}));
 const other=await context.newPage();await other.goto(link);await visible(other.getByRole('heading',{name:'You’re booked.'}));
 await click(other,'Cancel appointment');await visible(other.getByRole('dialog',{name:'Cancel your appointment?'}));
 assert.equal(await other.evaluate(()=>document.activeElement.textContent),'Keep my appointment');
 await other.keyboard.press('Escape');await other.getByRole('dialog').waitFor({state:'hidden'});
 await other.waitForFunction(()=>document.activeElement.textContent==='Cancel appointment');
 await click(other,'Cancel appointment');await click(other,'Keep my appointment');await other.getByRole('dialog').waitFor({state:'hidden'});
 await click(other,'Cancel appointment');await audit(other,'cancel confirmation dialog');await width(other);
 const destructive=other.getByRole('button',{name:'Yes, cancel appointment'});
 await keyboardPerimeter(other,other.getByRole('button',{name:'Close cancellation confirmation'}));await keyboardPerimeter(other,other.getByRole('button',{name:'Keep my appointment'}));await keyboardPerimeter(other,destructive);await destructive.evaluate(el=>el.blur());
 await destructive.hover();assert.equal(await destructive.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(128, 37, 31)','Destructive hover must remain red');
 const safe=other.getByRole('button',{name:'Keep my appointment'});assert.equal(await safe.evaluate(el=>getComputedStyle(el).minHeight),await destructive.evaluate(el=>getComputedStyle(el).minHeight));
 await other.screenshot({path:out+'/cancel-confirm-dialog.png',fullPage:true});
 // Failed cancellation must retain a recoverable confirmation dialog.
 await other.route('**/api/bookings/cancel',route=>route.fulfill({status:503,contentType:'application/json',body:'{"error":{"code":"TEMPORARILY_UNAVAILABLE"}}'}));
 await click(other,'Yes, cancel appointment');await visible(other.getByRole('alert'));await captureState(other,'cancel-error');await other.unroute('**/api/bookings/cancel');
 await click(other,'Yes, cancel appointment');await visible(other.getByRole('dialog',{name:'Appointment cancelled'}));
 await audit(other,'cancel success dialog');await other.screenshot({path:out+'/cancel-success-dialog.png',fullPage:true});
 await click(other,'Return to home');await other.waitForURL(base+'/');await visible(other.locator('.service').first());
 await other.goto(link);await visible(other.getByRole('heading',{name:'Your booking is cancelled.'}));await cancelledState(other);
 await other.getByRole('link',{name:'Return to home',exact:true}).click();await other.waitForURL(base+'/');await visible(other.locator('.service').first());
 await page.reload();await visible(page.getByRole('heading',{name:'Your booking is cancelled.'}));
 await managementLayout(page,'cancelled');await keyboardPerimeter(page,page.getByRole('link',{name:'Return to home',exact:true}));await other.close();
 // Real competing requests from two isolated browser sessions.
 const rivalContext=await browser.newContext({viewport:{width:390,height:844}});const rival=await rivalContext.newPage();
 await service(page);await service(rival,'laptop');await details(page);await details(rival);
 await Promise.all([click(page,'Confirm appointment'),click(rival,'Confirm appointment')]);
 const winner=await Promise.any([page,rival].map(async p=>{await visible(p.getByRole('heading',{name:'You’re booked.'}));return p;}));
 const loser=winner===page?rival:page;
 await visible(loser.getByText(/That time is no longer available/));await loser.screenshot({path:out+'/conflict.png',fullPage:true});
 await loser.locator('.slot-option').first().click();await click(loser,'Continue to details');assert.equal(await loser.getByLabel('Full name').inputValue(),'Demo Customer');assert.equal(await loser.getByLabel('Email address').inputValue(),'demo@example.test');
 await cancel(winner);await rivalContext.close();
 // Lose the response after the server commits, then reload and replay.
 await service(page);await details(page);
 let originalKey;
 await page.route('**/api/bookings',async route=>{originalKey=route.request().headers()['idempotency-key'];const result=await route.fetch();assert.equal(result.status(),201);await route.abort();});
 await click(page,'Confirm appointment');await visible(page.getByText(/connection was interrupted/i));await captureState(page,'interrupted-booking');
 await page.unroute('**/api/bookings');await page.reload();await visible(page.getByRole('heading',{name:'Finish your previous booking'}));await captureState(page,'reload-recovery');
 await page.route('**/api/bookings',async route=>{assert.equal(route.request().headers()['idempotency-key'],originalKey);const result=await route.fetch();assert.equal(result.status(),200);await route.fulfill({response:result});});
 await click(page,'Retry confirmation');await visible(page.getByRole('heading',{name:'You’re booked.'}));await page.unroute('**/api/bookings');await cancel(page);
 await context.close();console.log('Browser checks passed: responsive service widths, axe scans, happy path, reload, cancellation, conflict retention, lost-response replay.');
 }finally{await browser.close();}
})().catch(error=>{console.error('Browser verification failed:',String(error?.message??error).replace(/#[A-Za-z0-9_-]{43}/g,'#[REDACTED]'));process.exitCode=1;});
