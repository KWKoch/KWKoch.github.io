import { chromium, devices } from 'playwright';
const pages=['index.html','neon-defense.html','about.html','contact.html','privacy.html'];
const sizes=[{name:'phone',...devices['Pixel 7']},{name:'iphone-webkit-size',viewport:{width:390,height:664},isMobile:true,hasTouch:true},{name:'tablet',viewport:{width:700,height:900}},{name:'desktop',viewport:{width:1280,height:800}}];
const b=await chromium.launch(); let fail=0; const shots=[];
const m=()=>{const t=document.querySelector('.sitetop').getBoundingClientRect(),h=document.querySelector('header.site').getBoundingClientRect(),a=document.querySelector('.adtop').getBoundingClientRect(),mn=document.querySelector('main').getBoundingClientRect();
 const hit=r=>{const e=document.elementFromPoint(innerWidth/2,r.top+r.height/2);return !!(e&&e.closest('.sitetop'))};
 return {y:Math.round(scrollY),top:Math.round(t.top),bot:Math.round(t.bottom),adUnderMenu:Math.abs(a.top-h.bottom)<=1,hit:hit(h)&&hit(a),mainTop:Math.round(mn.top+scrollY),pos:getComputedStyle(document.querySelector('.sitetop')).position,ox:document.documentElement.scrollWidth>innerWidth}};
for(const s of sizes){ const {name,...opt}=s; const ctx=await b.newContext(opt);
 for(const p of pages){ const pg=await ctx.newPage(); await pg.goto('http://localhost:8080/'+p,{waitUntil:'load'}); await pg.waitForTimeout(200);
  const max=await pg.evaluate(()=>document.documentElement.scrollHeight-innerHeight); const rs=[];
  for(const y of [0,150,400,900,1600,max]){ if(y>max&&y!==max)continue; await pg.mouse.wheel(0,0); await pg.evaluate(v=>window.scrollTo(0,v),y); await pg.waitForTimeout(120); rs.push(await pg.evaluate(m)); }
  // also scroll with the wheel like a person
  await pg.evaluate(()=>window.scrollTo(0,0)); for(let i=0;i<6;i++){await pg.mouse.wheel(0,250);await pg.waitForTimeout(80)} rs.push(await pg.evaluate(m));
  const r0=rs[0]; const ok=rs.every(r=>r.top===0&&r.bot===r0.bot&&r.adUnderMenu&&r.hit&&r.pos==='fixed'&&!r.ox)&&r0.mainTop>=r0.bot-1&&rs.some(r=>r.y>0||max<=0);
  if(!ok)fail++;
  console.log(`${ok?'PASS':'FAIL'} ${name}/${p} max=${max} block=${r0.bot} mainStart=${r0.mainTop} ys=${rs.map(r=>r.y+':'+r.top).join(',')}`);
  await pg.evaluate(()=>window.scrollTo(0,700)); await pg.waitForTimeout(100);
  if(name==='phone'&&(p==='index.html'||p==='privacy.html')){const shot=await pg.screenshot({type:'jpeg',quality:45});shots.push(`SHOT ${name}/${p} ${shot.toString('base64')}`)}
  await pg.close(); }
 const pg=await ctx.newPage(); await pg.goto('http://localhost:8080/index.html#in-development',{waitUntil:'load'}); await pg.waitForTimeout(400);
 const r=await pg.evaluate(()=>({blockBottom:Math.round(document.querySelector('.sitetop').getBoundingClientRect().bottom),targetTop:Math.round(document.getElementById('in-development').getBoundingClientRect().top)}));
 const ok=r.targetTop>=r.blockBottom-1; if(!ok)fail++; console.log(`${ok?'PASS':'FAIL'} ${name}/anchor ${JSON.stringify(r)}`); await pg.close(); await ctx.close(); }
await b.close(); console.log('DONE fails='+fail); for(const x of shots)console.log(x); if(fail)process.exit(1)
