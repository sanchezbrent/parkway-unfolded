/* The guided Parkway atlas, built on the unchanged source records. */
(function(){
'use strict';
const demoGroup='135',picks=['135','138','82','105','100','91'];
const openingQuery=new URLSearchParams((window.GSPInitialViewHash??location.hash).slice(1));
let group=demoGroup,unfolded=false,progress=0,selected=null,hasUnfolded=false,animation=null,scene=null,activeDialogFocus=null,galleryOpened=false,comparisonOrigin='explore';
const priorSwitch=switchWorkspace;
let landingDemo=null,landingDemoFrame=null,landingDemoPlayed=false,landingDemoVisible=false,sharing=false;
let navigationReady=false,navigationRestoring=false,navigationQueued=false,navigationQuery=null,navigationRestoreToken=0;
function shareButtonHTML(kind){
 return `<button class="simple-share" type="button" data-simple-share aria-label="Share this ${kind}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/></svg><span>Share<span class="simple-share-context"> this ${kind}</span></span></button>`;
}
const experience=document.createElement('section');
experience.id='simpleExperience';experience.className='wrap';experience.tabIndex=-1;
const skip=document.querySelector('.skip-link');if(skip){skip.href='#simpleLanding';skip.textContent='Skip to the Parkway';}
$('brandHome').setAttribute('aria-label','Return to the full Parkway');
experience.innerHTML=`<div class="simple-shell"><section class="simple-scene" aria-labelledby="simpleExitHeading"><header class="simple-scene-head"><div class="simple-location"><h2 class="simple-exit" id="simpleExitHeading"></h2><p class="simple-exit-road"><span id="simpleExitRoad"></span><span class="simple-county" id="simpleCounty"></span></p></div><div class="simple-scene-actions"><button class="simple-primary" id="simpleUnfold" aria-controls="simpleMap" aria-expanded="false">Unfold this exit</button>${shareButtonHTML('exit')}</div></header><div class="simple-canvas" id="simpleCanvas"><span class="simple-map-note" id="simplePhase">On the map</span><span class="simple-north">N ↑</span><svg class="simple-map" id="simpleMap" role="group"></svg></div><footer class="simple-scene-foot"><p id="simpleSceneHint">The highlighted lines are the ramps.</p><span id="simpleScaleNote">North stays up.</span></footer><nav class="simple-exit-neighbors" aria-label="Nearby Parkway exits"><button class="simple-exit-step" id="simpleNorth" type="button"><span>North</span><strong></strong></button><button class="simple-exit-step" id="simpleSouth" type="button"><span>South</span><strong></strong></button></nav></section><div class="simple-next" id="simpleNext" hidden><p id="simpleNextHint">Pick a shape to take a closer look.</p><button class="text-button" id="simpleAnother">Try another exit</button></div><section class="simple-selected" id="simpleSelected" aria-labelledby="simpleSelectedTitle" hidden></section><details class="simple-discover" id="simpleDiscover" hidden><summary>Explore other exits</summary><div class="simple-picks" id="simplePicks"></div><button class="text-button simple-browse-all" id="simpleBrowseAll">Find any Parkway exit</button></details><p class="sr-only" role="status" aria-live="polite" id="simpleAnnouncement"></p></div>`;
$('top').prepend(experience);
const landing=document.createElement('section');landing.id='simpleLanding';landing.className='wrap';
landing.innerHTML=`<div class="simple-landing-hero"><div class="simple-landing-copy"><h2>Every exit has a shape.</h2><p>Take the Garden State Parkway’s ramps off the map and explore their shapes.</p><form class="simple-landing-search" id="simpleLandingSearchForm" role="search" aria-label="Find a Parkway exit"><label for="simpleLandingSearch">Find your exit</label><div class="simple-landing-search-row"><input id="simpleLandingSearch" class="simple-find-input" name="exit" type="search" autocomplete="off" enterkeyhint="search" placeholder="Exit, road, or county"><button class="simple-primary" type="submit">Find</button></div></form><button class="text-button simple-demo-link" id="simpleStart">Or explore Exit 135</button></div><section class="simple-demo" id="simpleDemo" aria-labelledby="simpleDemoTitle"><header class="simple-demo-head"><div><h3 id="simpleDemoTitle">Exit 135</h3><p>Central Avenue / Clark</p></div><button class="text-button" id="simpleDemoReplay" aria-controls="simpleDemoMap">Unfold ramps</button></header><div class="simple-demo-canvas"><span class="simple-demo-phase" id="simpleDemoPhase">On the map</span><span class="simple-demo-north" aria-hidden="true">N ↑</span><svg id="simpleDemoMap" viewBox="0 0 520 286" role="img" aria-labelledby="simpleDemoSvgTitle simpleDemoSvgDesc"></svg></div><p class="simple-demo-caption">The same ramps. Their bends stay the same.</p><span class="sr-only" role="status" id="simpleDemoStatus"></span></section></div><nav class="simple-view-nav" aria-label="Ways to explore"><button data-simple-workspace="overview" aria-pressed="true">Parkway map</button><button data-simple-workspace="atlas" aria-pressed="false">Ramp shapes</button><button data-simple-workspace="superlatives" aria-pressed="false" class="simple-gold">Top 10s</button></nav>`;
$('top').prepend(landing);
const tools=document.createElement('section');tools.id='simpleTools';tools.className='wrap';tools.setAttribute('aria-label','Browse and map options');
for(const selector of ['.shared-range','.integrated-layers','.layer-legends'])tools.append(document.querySelector(selector));
landing.after(tools);
const collectionCopy=$('atlas').querySelector('.atlas-copy p');collectionCopy.textContent='Explore the roads separately. Choose a shape to view its details, or see the ramps on the map.';
function setSimpleNavigation(view){
 document.body.dataset.simpleView=view;
 if(view!=='overview')finishLandingDemo();else maybeStartLandingDemo();
 if(skip){skip.href=view==='explore'?'#simpleExperience':['family','compare'].includes(view)?'#'+(view==='family'?'adoptionFamily':'compareDialog'):'#simpleLanding';skip.textContent=view==='explore'?'Skip to the exit':'Skip to the Parkway';}
 for(const button of landing.querySelectorAll('[data-simple-workspace]'))button.setAttribute('aria-pressed',String(button.dataset.simpleWorkspace===view));
 $('simpleBack').hidden=!['explore','family','compare'].includes(view);
 $('simpleFind').hidden=view==='overview';
 $('simpleBack').textContent=view==='explore'?'← Parkway map':view==='compare'&&comparisonOrigin==='atlas'?'← Ramp shapes':'← Back to the exit';
}

const headerNav=document.createElement('nav');headerNav.className='simple-header-nav';headerNav.setAttribute('aria-label','Explore the Parkway');
headerNav.innerHTML='<button id="simpleBack" hidden>← Back to the exit</button><button id="simpleFind">Find your exit <span aria-hidden="true">⌕</span></button><button id="simpleFamily" hidden>My ramps</button>';
document.querySelector('.header-tools').append(headerNav);
headerNav.append($('themeToggle'));
const about=document.createElement('dialog');about.id='simpleAbout';about.className='simple-dialog';about.setAttribute('aria-labelledby','simpleAboutTitle');
about.innerHTML=`<header class="simple-dialog-head"><h2 id="simpleAboutTitle">About Parkway Unfolded</h2><button class="icon-button" data-simple-close="simpleAbout" aria-label="Close About">✕</button></header><div class="simple-dialog-body"><p>Parkway Unfolded takes the Garden State Parkway’s entrance ramps, exit ramps and connecting roads off the map, so you can look closely at their shapes.</p><p>Browse the Parkway map by county, explore the ramp shapes, or visit the Top 10s. The opening example shows how the roads unfold. Find your exit by number, road or county, or choose <strong>Or explore Exit 135</strong> to try the example yourself. At an exit, choose <strong>Unfold this exit</strong> to pull its ramps apart. The same lines move from their real locations into separate spaces: their bends stay the same, north stays up, and each drawing is enlarged to fit. Select one to learn about it or adopt it for fun.</p><h3>The roads are real. The adoption is pretend.</h3><p>Nicknames and adoption papers are extremely unofficial. Saved ramps stay in this browser, on this device. Some drawings show only part of a longer connection.</p><h3>About the data</h3><p>All 359 drawings come from NJDOT’s August 2025 road map. Traffic figures are daily averages from 2024. Toll information uses published 2026 schedules. These are dated snapshots, rather than live driving conditions.</p><p><a href="https://www.nj.gov/transportation/refdata/gis/data.shtm" target="_blank" rel="noopener">NJDOT road maps</a> · <a href="https://www.njta.gov/document/2026-parkway-cash-rates/" target="_blank" rel="noopener">NJTA toll schedules</a></p><p>Explore the project’s <a href="https://github.com/sanchezbrent/parkway-unfolded" target="_blank" rel="noopener">source, data and earlier versions on GitHub</a>.</p></div>`;
document.body.append(about);
const theme=document.querySelector('.theme-control');if(theme)about.querySelector('.simple-dialog-body').append(theme);
const finder=document.createElement('dialog');finder.id='simpleFinder';finder.className='simple-dialog';finder.setAttribute('aria-labelledby','simpleFindTitle');
finder.innerHTML=`<header class="simple-dialog-head"><h2 id="simpleFindTitle">Find your exit</h2><button class="icon-button" data-simple-close="simpleFinder" aria-label="Close exit search">✕</button></header><div class="simple-dialog-body"><label class="simple-find-label" for="simpleSearch">Exit number, connecting road or county</label><input class="simple-find-input" id="simpleSearch" type="search" autocomplete="off" placeholder="Try 135, Route 37, or Ocean…" aria-controls="simpleFindList"><p class="simple-find-count" id="simpleFindCount" role="status"></p></div><div class="simple-find-list" id="simpleFindList"></div>`;
document.body.append(finder);
const shareDialog=document.createElement('dialog');shareDialog.id='simpleShareDialog';shareDialog.className='simple-dialog simple-share-dialog';shareDialog.setAttribute('aria-labelledby','simpleShareTitle');
shareDialog.innerHTML='<header class="simple-dialog-head"><h2 id="simpleShareTitle">Share this view</h2><button class="icon-button" data-simple-close="simpleShareDialog" aria-label="Close sharing">✕</button></header><div class="simple-dialog-body"><p>Copy this link to open the same view.</p><label for="simpleShareURL">Link to this view</label><input class="simple-find-input" id="simpleShareURL" type="url" readonly spellcheck="false"><button class="simple-share" type="button" id="simpleSelectShareURL">Select link</button><p class="simple-share-help">Select the link, then use your device’s Copy command.</p></div>';
document.body.append(shareDialog);
const footer=document.querySelector('.site-footer');
footer.innerHTML='<p>Real road shapes · NJDOT, August 2025</p><nav aria-label="Project information"><button class="text-button" id="simpleAboutButton">About &amp; sources</button><a href="https://github.com/sanchezbrent/parkway-unfolded" target="_blank" rel="noopener">Project on GitHub</a></nav>';

// Friendly visual descriptions, illustrated with exact existing source paths.
const shapeGuideExamples=[
 {fid:5687,title:'Loop'},
 {fid:5483,title:'Hook'},
 {fid:5496,title:'Straight'}
];
function shapeGuideHTML(id){
 return `<header><h3 id="${id}">Shape guide</h3><p>Explore an example exit.</p></header><div class="simple-guide-examples">${shapeGuideExamples.map(example=>shapeGuideButtonHTML(byFID.get(example.fid),example.title)).join('')}</div><p class="simple-guide-note">North up. Each road enlarged to fit.</p>`;
}
function shapeGuideButtonHTML(r,title){
 const project=fit(sourceBounds(r),110,90,12),exit=r.group==='12'?'Access 12':`Exit ${r.number}`;
 return `<button class="simple-guide-example" type="button" data-guide-fid="${Number(r.fid)}" aria-label="${esc(title)}. Explore ${esc(exit)}, ${esc(movement(r))}, ${esc(publicRoad(r.road))}."><svg viewBox="0 0 110 90" aria-hidden="true"><path d="${xyPath(r.source_xy,project)}" data-source-fid="${Number(sourceFID(r))}" data-source-vertices="${r.source_xy.length}"/></svg><span><strong>${esc(title)}</strong><span>${esc(publicRoad(r.road))}</span><small>Explore ${esc(exit)}</small></span></button>`;
}
const guide=document.createElement('aside');guide.className='simple-shape-guide simple-ramp-suggestions';guide.setAttribute('aria-labelledby','simpleGuideTitle');
const sceneFrame=document.createElement('div');sceneFrame.className='simple-scene-layout';const sceneElement=experience.querySelector('.simple-scene');sceneElement.before(sceneFrame);sceneFrame.append(sceneElement,$('simpleSelected'),$('simpleNext'),guide);
const galleryGuide=document.createElement('details');galleryGuide.className='simple-gallery-guide';galleryGuide.innerHTML='<summary>Shape guide</summary><div class="simple-shape-guide" aria-labelledby="simpleGalleryGuideTitle">'+shapeGuideHTML('simpleGalleryGuideTitle')+'</div>';
$('atlas').querySelector('.atlas-intro').after(galleryGuide);
for(const host of [guide,galleryGuide])host.addEventListener('click',event=>{const button=event.target.closest('[data-guide-fid]');if(!button)return;const r=byFID.get(Number(button.dataset.guideFid));if(state.section&&!sectionGroups(state.section).includes(r.group)){state.section='';state.filters.group='';}showGroup(r.group,{focus:true,select:r.fid});refreshSharedControls();});

// Samples describe similarity only. Every preview still draws every source vertex.
const discoveryProfiles=new Map();
function discoveryProfile(r){
 if(!discoveryProfiles.has(r.fid)){
  const project=fit(sourceBounds(r),1,1,0);
  discoveryProfiles.set(r.fid,Array.from({length:24},(_,i)=>project(sample(r,i/23).xy)));
 }
 return discoveryProfiles.get(r.fid);
}
function discoveryDistance(a,b){
 const first=discoveryProfile(a),second=discoveryProfile(b);
 let forward=0,reverse=0;
 for(let i=0;i<first.length;i++){
  const p=first[i],q=second[i],back=second[second.length-1-i];
  forward+=(p[0]-q[0])**2+(p[1]-q[1])**2;reverse+=(p[0]-back[0])**2+(p[1]-back[1])**2;
 }
 return Math.min(forward,reverse)/first.length;
}
function discoverySuggestions(reference){
 const sources=new Set(DATA.groups[reference.group].fids.map(fid=>sourceFID(byFID.get(fid))));
 const available=r=>r.group!==reference.group&&!sources.has(sourceFID(r));
 const curved=DATA.metrics_by_fid[reference.fid].path_to_chord_ratio>=1.4;
 const examples=[...shapeGuideExamples].sort((a,b)=>{
  const order=curved?['Straight','Hook','Loop']:['Loop','Hook','Straight'];return order.indexOf(a.title)-order.indexOf(b.title);
 });
 const contrast=examples.find(example=>available(byFID.get(example.fid))),different=byFID.get(contrast.fid);
 const similar=records.filter(r=>available(r)&&r.group!==different.group).map(r=>({r,distance:discoveryDistance(reference,r)})).sort((a,b)=>a.distance-b.distance||a.r.fid-b.r.fid)[0].r;
 return [{r:similar,title:'A similar shape'},{r:different,title:contrast.title==='Straight'?'Try a straight run':`Try a ${contrast.title.toLowerCase()}`}];
}
function renderRampSuggestions(){
 const key=`${group}:${selected||''}`;if(guide.dataset.viewKey===key)return;
 const current=DATA.groups[group].fids.map(fid=>byFID.get(fid)),reference=byFID.get(selected)||current.reduce((a,b)=>DATA.metrics_by_fid[b.fid].path_to_chord_ratio>DATA.metrics_by_fid[a.fid].path_to_chord_ratio?b:a);
 const suggestions=discoverySuggestions(reference);
 if(!selected)suggestions[0].title='Try another shape';
 guide.innerHTML=`<header><h3 id="simpleGuideTitle">Keep exploring</h3><p>Two shapes from other exits.</p></header><div class="simple-guide-examples">${suggestions.map(({r,title})=>shapeGuideButtonHTML(r,title)).join('')}</div><p class="simple-guide-note">North up. Each road enlarged to fit.</p>`;
 guide.dataset.viewKey=key;
}

// Historical summaries from NJTA's GSP History; no archive media is reproduced.
const parkwayOddities=[
 {copy:'The Bibbery at Forked River was a children’s diner. Adults could come in only when accompanied by a child.',source:'https://gsphistory.njta.gov/#clients',section:'Driving: Amenities'},
 {copy:'In 1964, 23 children born along the Parkway belonged to its Stork Club. The Highway Authority held birthday parties for the children.',source:'https://gsphistory.njta.gov/#price',section:'Effects: What makes the Parkway special?'},
 {copy:'Early Parkway rumble strips were called “singing shoulders”: textured concrete that made a noise when tires strayed beyond the travel lane.',source:'https://gsphistory.njta.gov/#portfolio',section:'Designing: Singing Shoulders'},
 {copy:'Early Parkway entrance signs used a trapezoid shape to make the road stand out from other highways.',source:'https://gsphistory.njta.gov/#portfolio',section:'Designing: Signage'}
];
let oddityIndex=Math.floor(Math.random()*parkwayOddities.length);
const oddity=document.createElement('aside');oddity.id='simpleOddity';oddity.className='simple-oddity';oddity.setAttribute('aria-labelledby','simpleOddityTitle');
oddity.innerHTML='<div class="simple-oddity-copy"><span class="simple-oddity-eyebrow" id="simpleOddityTitle">A Parkway oddity</span><div aria-live="polite" aria-atomic="true"><p id="simpleOddityCopy"></p></div></div><div class="simple-extra-actions"><button class="text-button" id="simpleOddityNext">Another oddity</button><a id="simpleOdditySource" target="_blank" rel="noopener">Source: NJTA history</a></div>';
const extras=document.createElement('div');extras.id='simpleExtras';extras.className='simple-extras';
const adoptionWelcome=$('editorialDiscoveries');
adoptionWelcome.before(extras);extras.append(oddity,adoptionWelcome);
adoptionWelcome.setAttribute('aria-label','Adopt a ramp');
adoptionWelcome.querySelector('h3').textContent='Adopt a ramp';
adoptionWelcome.querySelector('p').textContent='Pick a bend. Become unnecessarily attached.';
const adoptionWelcomeButton=adoptionWelcome.querySelector('[data-adoption-random]');
adoptionWelcomeButton.classList.replace('adoption-button','text-button');
adoptionWelcomeButton.textContent='Meet a random ramp';
function renderOddity(){
 const item=parkwayOddities[oddityIndex];$('simpleOddityCopy').textContent=item.copy;
 $('simpleOdditySource').href=item.source;$('simpleOdditySource').setAttribute('aria-label','Source: NJTA history. '+item.section+'.');
}
$('simpleOddityNext').addEventListener('click',()=>{oddityIndex=(oddityIndex+1)%parkwayOddities.length;renderOddity();});
renderOddity();

function simpleCellProjection(r,cell,padding={left:23,right:23,top:21,bottom:43}){
 const local=fit(sourceBounds(r),cell.w,cell.h,padding);
 const p=xy=>{const q=local(xy);return [q[0]+cell.x,q[1]+cell.y];};p.s=local.s;return p;
}
function simpleBlendedProjection(start,end,amount){
 const p=xy=>{const a=start(xy),b=end(xy);return [mix(a[0],b[0],amount),mix(a[1],b[1],amount)];};
 p.s=mix(start.s,end.s,amount);return p;
}
function sceneLayout(count,width){
 const small=width<600,cols=small?Math.min(2,count):count>6?4:Math.min(2,count),rows=Math.ceil(count/cols);
 const mapHeight=small?350:Math.round(Math.min(520,Math.max(420,width*.46)));
 const height=Math.max(mapHeight,rows*(small?150:210)+50),gap=small?12:18,pad=small?16:25,top=42;
 const cellW=(width-pad*2-gap*(cols-1))/cols,cellH=(height-top-18-gap*(rows-1))/rows;
 return {width,height,mapHeight,cells:Array.from({length:count},(_,i)=>({x:pad+(i%cols)*(cellW+gap),y:top+Math.floor(i/cols)*(cellH+gap),w:cellW,h:cellH}))};
}
// The opening uses the same original points and the same uniform-scale projections.
function paintLandingDemo(amount){
 if(!landingDemo)return;
 landingDemo.progress=amount;landingDemo.context.style.opacity=String(1-amount);
 for(const entry of landingDemo.ramps){
  entry.tile.style.opacity=String(amount);
  entry.path.setAttribute('d',xyPath(entry.r.source_xy,simpleBlendedProjection(landingDemo.map,entry.end,amount)));
 }
 $('simpleDemoPhase').textContent=amount===0?'On the map':amount===1?'Same ramps, unfolded':'Unfolding';
}
function finishLandingDemo(){
 if(!landingDemo)return;
 if(landingDemoFrame!==null){cancelAnimationFrame(landingDemoFrame);landingDemoFrame=null;paintLandingDemo(1);}
 const button=$('simpleDemoReplay');button.disabled=false;
 button.textContent=reduced.matches?(landingDemo.progress===1?'Show on map':'Show unfolded'):(landingDemo.progress===1?'Replay unfolding':'Unfold ramps');
}
function runLandingDemo(manual=false){
 if(!landingDemo||landingDemoFrame!==null)return;
 landingDemoPlayed=true;
 if(reduced.matches){paintLandingDemo(landingDemo.progress===1?0:1);finishLandingDemo();return;}
 paintLandingDemo(0);$('simpleDemoReplay').disabled=true;$('simpleDemoReplay').textContent='Unfolding…';
 const start=performance.now(),hold=400,duration=1550;
 function tick(now){
  if(document.hidden||document.body.dataset.simpleView!=='overview'||!landingDemoVisible){finishLandingDemo();return;}
  const t=Math.min(1,Math.max(0,(now-start-hold)/duration));
  paintLandingDemo(t*t*(3-2*t));
  if(t<1)landingDemoFrame=requestAnimationFrame(tick);
  else{landingDemoFrame=null;finishLandingDemo();if(manual)$('simpleDemoStatus').textContent='The same four ramps, unfolded. Choose Explore Exit 135 to take a closer look.';}
 }
 landingDemoFrame=requestAnimationFrame(tick);
}
function maybeStartLandingDemo(){
 if(landingDemo&&landingDemoVisible&&!landingDemoPlayed&&!reduced.matches&&!document.hidden&&document.body.dataset.simpleView==='overview')runLandingDemo();
}
function buildLandingDemo(){
 const g=DATA.groups[demoGroup],svg=$('simpleDemoMap'),width=520,height=286;
 const map=fit(padBounds(g.bounds,.12,150),width,height,{left:32,right:32,top:18,bottom:18});
 append(svg,'title',{id:'simpleDemoSvgTitle'},'Garden State Parkway Exit 135, unfolding');
 append(svg,'desc',{id:'simpleDemoSvgDesc'},'Four real ramps move from their map positions into separate drawings. Their bends and north-up orientation stay the same.');
 // All tiles stay beneath all roads throughout the transition.
 const tiles=append(svg,'g',{'aria-hidden':'true'}),context=append(svg,'g',{class:'simple-context','aria-hidden':'true'}),roads=append(svg,'g',{'aria-hidden':'true'});
 for(const l of g.context_lines)append(context,'path',{d:xyPath(l.xy,map),class:l.role==='mainline'?'simple-mainline':''});
 landingDemo={map,context,ramps:[],progress:0};
 g.fids.forEach((fid,i)=>{
  const r=byFID.get(fid),cell={x:18+(i%2)*250,y:18+Math.floor(i/2)*133,w:234,h:117};
  const tile=append(tiles,'rect',{x:cell.x,y:cell.y,width:cell.w,height:cell.h,rx:10,class:'simple-demo-tile'});
  const path=append(roads,'path',{class:'simple-road','data-demo-fid':Number(fid),'data-source-fid':Number(sourceFID(r)),'data-source-vertices':r.source_xy.length});
  landingDemo.ramps.push({r,tile,path,end:simpleCellProjection(r,cell,16)});
 });
 paintLandingDemo(reduced.matches?1:0);finishLandingDemo();
 $('simpleDemoReplay').addEventListener('click',()=>runLandingDemo(true));
 new IntersectionObserver(entries=>{
  landingDemoVisible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.35;
  if(!landingDemoVisible)finishLandingDemo();else maybeStartLandingDemo();
 },{threshold:[0,.35]}).observe($('simpleDemo'));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finishLandingDemo();else maybeStartLandingDemo();});
 reduced.addEventListener('change',()=>{finishLandingDemo();if(reduced.matches)paintLandingDemo(1);finishLandingDemo();maybeStartLandingDemo();});
}
function drawScene(){
 if(animation!==null){cancelAnimationFrame(animation);animation=null;progress=unfolded?1:0;}
 const svg=$('simpleMap'),g=DATA.groups[group],rs=g.fids.map(fid=>byFID.get(fid));
 const layout=sceneLayout(rs.length,Math.max(280,$('simpleCanvas').clientWidth));
 const map=fit(padBounds(g.bounds,.12,150),layout.width,layout.mapHeight,{left:36,right:36,top:47,bottom:25});
 svg.replaceChildren();svg.setAttribute('viewBox',`0 0 ${layout.width} ${layout.height}`);svg.setAttribute('aria-label',`${groupLabel(group)}, ${groupNames[group]}. The same real ramp shapes on and off the map.`);
 append(svg,'title',{},`Garden State Parkway ${groupLabel(group).toLowerCase()}`);
 append(svg,'desc',{},'Unfold this exit to separate the highlighted ramps from nearby roads. Every ramp keeps its original bends and north-up orientation.');
 const context=append(svg,'g',{class:'simple-context','aria-hidden':'true'});
 for(const l of g.context_lines)append(context,'path',{d:xyPath(l.xy,map),class:l.role==='mainline'?'simple-mainline':''});
 scene={svg,context,rs,map,layout,ramps:[]};
 rs.forEach((r,i)=>{
  const cell=layout.cells[i],end=simpleCellProjection(r,cell),node=append(svg,'g',{class:'simple-ramp','data-simple-fid':r.fid,'aria-label':`${movement(r)}, ${publicRoad(r.road)}`});
  const rect=append(node,'rect',{x:cell.x,y:cell.y,width:cell.w,height:cell.h,rx:12,class:'simple-ramp-cell'});
  const path=append(node,'path',{class:'simple-road','data-source-fid':Number(sourceFID(r)),'data-source-vertices':r.source_xy.length});
  const label=append(node,'text',{x:cell.x+cell.w/2,y:cell.y+cell.h-17,class:'simple-ramp-label'},movement(r));
  const number=append(node,'text',{x:cell.x+17,y:cell.y+22,class:'simple-ramp-number'},String(i+1));
  const choose=()=>{if(progress===1)selectRamp(r.fid);};
  node.addEventListener('click',choose);node.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();choose();}});
  scene.ramps.push({r,node,rect,path,label,number,end});
 });
 paintScene(progress);paintSceneCopy();
}
function paintScene(amount){
 if(!scene)return;
 scene.svg.setAttribute('viewBox',`0 0 ${scene.layout.width} ${mix(scene.layout.mapHeight,scene.layout.height,amount)}`);
 scene.context.style.opacity=String(1-amount);
 for(const entry of scene.ramps){
  const {r,node,rect,path,label,number,end}=entry;
  path.setAttribute('d',xyPath(r.source_xy,simpleBlendedProjection(scene.map,end,amount)));
  rect.style.opacity=String(amount);rect.style.pointerEvents=amount===1?'all':'none';
  label.style.opacity=String(amount);number.style.opacity=String(amount);
  node.setAttribute('tabindex',amount===1?'0':'-1');node.setAttribute('aria-hidden',String(amount!==1));
  if(amount===1){node.setAttribute('role','button');node.setAttribute('aria-pressed',String(selected===r.fid));}else{node.removeAttribute('role');node.removeAttribute('aria-pressed');}
 }
}
function paintSceneCopy(){
 $('simpleExitHeading').textContent=groupLabel(group);$('simpleExitRoad').textContent=groupNames[group];$('simpleCounty').textContent=groupCounties(group).map(name=>`${name} County`).join(' / ');
 $('simplePhase').textContent=unfolded?'The same roads, unfolded':'On the map';
 $('simpleUnfold').textContent=unfolded?'Back on the map':'Unfold this exit';$('simpleUnfold').disabled=false;$('simpleUnfold').setAttribute('aria-expanded',String(unfolded));
 $('simpleMap').removeAttribute('aria-busy');
 const ramp=unfolded?byFID.get(selected):null;
 $('simpleSceneHint').textContent=ramp?`Selected: ${publicRoad(ramp.road)} · ${movement(ramp)}.`:unfolded?'Choose a ramp to view its details.':'The highlighted lines are the ramps.';
 $('simpleScaleNote').textContent=unfolded?'North up · enlarged to fit':'North stays up.';
 $('simpleNextHint').textContent=unfolded?'Pick a shape to take a closer look.':'Unfold this exit to see its ramps separately.';
 $('simpleNext').hidden=!hasUnfolded||!!ramp;$('simpleDiscover').hidden=!hasUnfolded;
 renderRampSuggestions();
 const neighbors=adjacentSimpleGroups(group);
 for(const direction of ['north','south']){
  const button=$(direction==='north'?'simpleNorth':'simpleSouth'),id=neighbors[direction];
  button.disabled=!id;button.querySelector('strong').textContent=id?groupLabel(id):'End of Parkway';
  button.setAttribute('aria-label',id?`${direction==='north'?'North':'South'} to ${groupLabel(id)}, ${groupNames[id]}`:`${direction==='north'?'North':'South'} end of the Parkway`);
 }
}
function adjacentSimpleGroups(id){
 const index=groupOrder.indexOf(id);
 return {north:index>0?groupOrder[index-1]:null,south:index>=0&&index<groupOrder.length-1?groupOrder[index+1]:null};
}
function stepSimpleGroup(direction){
 const id=adjacentSimpleGroups(group)[direction];if(!id)return;
 const unfold=unfolded;
 if(state.section&&!sectionGroups(state.section).includes(id)){state.section='';state.filters.group='';}
 showGroup(id,{focus:true,unfold});refreshSharedControls();
}
function animateUnfold(target){
 if(animation!==null)return;
 unfolded=target;if(target)hasUnfolded=true;
 selected=null;$('simpleSelected').hidden=true;
 const from=progress,to=target?1:0,start=performance.now(),duration=reduced.matches?0:1100;
 $('simpleUnfold').disabled=true;$('simpleUnfold').textContent=target?'Unfolding…':'Back to the map…';$('simpleMap').setAttribute('aria-busy','true');
 function tick(now){
  const t=duration?Math.min(1,(now-start)/duration):1,eased=t*t*(3-2*t);
  progress=mix(from,to,eased);paintScene(progress);
  if(t<1)animation=requestAnimationFrame(tick);else{animation=null;progress=to;paintScene(progress);paintSceneCopy();syncHash();$('simpleAnnouncement').textContent=target?`${scene.rs.length} real ramp shapes have unfolded. Choose one to take a closer look.`:'The ramps are back in their real locations.';}
 }
 if(duration)animation=requestAnimationFrame(tick);else tick(start);
}
function showGroup(id,{focus=false,select=null,unfold=false}={}){
 if(!DATA.groups[id])return;
 rememberNavigationScroll();
 if(animation!==null){cancelAnimationFrame(animation);animation=null;}
 group=id;unfolded=false;progress=0;selected=null;state.group=id;state.selected=null;state.workspace='explore';
 setSimpleNavigation('explore');experience.hidden=false;for(const id of ['overview','atlas','superlatives','adoptionFamily','compareDialog'])$(id).hidden=true;
 $('simpleSelected').hidden=true;$('simpleAnnouncement').textContent='';drawScene();
 const validSelection=select&&byFID.get(select)?.group===id;
 if(unfold||validSelection){unfolded=true;hasUnfolded=true;progress=1;paintScene(1);paintSceneCopy();if(validSelection)selectRamp(select,{focus:false});}
 syncHash();
 if(focus){$('simpleExitHeading').tabIndex=-1;$('simpleExitHeading').focus({preventScroll:true});experience.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});}
}
function selectRamp(fid,{focus=true}={}){
 const r=byFID.get(fid);if(!r)return;selected=fid;state.selected=fid;
 for(const entry of scene.ramps)entry.node.setAttribute('aria-pressed',String(entry.r.fid===fid));
 const selectedHost=$('simpleSelected'),plaza=window.GSPTolls?.lookup(fid),note=[branchScope(r),warningFor(r)].filter(Boolean).join(' ');
 selectedHost.innerHTML=`<div class="simple-selected-top"><div><span class="adoption-eyebrow">A closer look · Exit ${esc(r.number)}</span><h3 id="simpleSelectedTitle">${esc(publicRoad(r.road))}</h3><p class="simple-ramp-meta">${esc(movement(r))} · ${esc(groupCounties(r.group).join(' / '))}</p></div><div class="simple-selected-actions">${shareButtonHTML('ramp')}<button class="simple-share simple-save-image" type="button" data-portrait-fid="${Number(fid)}">Save image</button><button class="adoption-button" data-adoption-visit="${Number(fid)}">Adopt this ramp ♡</button></div></div><details class="simple-road-info"><summary>More about this road</summary><p>${fmt(r.length_ft)} feet of road. ${esc(note||'This line follows the original road map.')}</p><div class="traffic-detail">${trafficDetailHTML(r)}</div><p>${plaza?`A toll is listed for this connection at ${esc(plaza.name)}.`:'No ramp toll is listed for this drawing. Other tolls may apply along your journey.'}</p><div class="simple-road-actions">${plaza?'<button class="text-button" id="simpleToll">View 2026 toll information</button>':''}<button class="text-button" id="simpleCompare">Compare with another ramp</button></div></details>`;
 selectedHost.hidden=false;paintSceneCopy();syncHash();
 $('simpleAnnouncement').textContent=`Selected ${publicRoad(r.road)}, ${movement(r).toLowerCase()}. Details follow the drawing.`;
 $('simpleToll')?.addEventListener('click',()=>window.GSPTolls.openPlaza(plaza.id));
 $('simpleCompare').addEventListener('click',()=>{state.compare=[fid,null];updateComparisonUI();switchWorkspace('compare',{scroll:true});});
 if(focus){$('simpleSelectedTitle').tabIndex=-1;$('simpleSelectedTitle').focus({preventScroll:true});selectedHost.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'nearest'});}
}
function exitViewQuery(){
 const query=new URLSearchParams({exit:group,view:unfolded?'unfolded':'map'});
 if(selected)query.set('ramp',String(selected));
 return query;
}
function exitShareData(){
 const url=new URL(location.href);url.hash=exitViewQuery().toString();
 const ramp=selected?byFID.get(selected):null,label=ramp?`${group==='12'?'Access':'Exit'} ${ramp.number}`:groupLabel(group);
 return {url:url.href,title:`${label} · Parkway Unfolded`,text:ramp?`${publicRoad(ramp.road)} · ${movement(ramp)} at ${label} on the Garden State Parkway.`:`Explore ${label} on the Garden State Parkway.`};
}
function selectShareLink(){const input=$('simpleShareURL');input.focus();input.select();}
async function shareCurrentExit(){
 if(sharing)return;
 const data=exitShareData();sharing=true;
 for(const button of experience.querySelectorAll('[data-simple-share]')){button.disabled=true;button.setAttribute('aria-busy','true');}
 try{
  if(typeof navigator.share==='function'){
   try{await navigator.share(data);return;}catch(error){if(error?.name==='AbortError')return;}
  }
  try{await navigator.clipboard.writeText(data.url);toast('Link copied.');}
  catch(error){$('simpleShareURL').value=data.url;openSimpleDialog(shareDialog);selectShareLink();}
 }finally{
  sharing=false;for(const button of experience.querySelectorAll('[data-simple-share]')){button.disabled=false;button.removeAttribute('aria-busy');}
 }
}
function navigationSnapshot(){
 return {version:1,workspace:state.workspace,section:state.section,group,unfolded,selected,hasUnfolded,activeGroup:state.group,activeSelected:state.selected,collection:state.collection,atlasMorph:state.morphAnimation?.to??state.morph,filters:{...state.filters},compare:[...state.compare],compareScale:state.compareScale,comparisonOrigin,galleryOpened,rankings:window.GSPSuperlatives?.navigationState,scroll:[scrollX,scrollY]};
}
function commitNavigation(replace=false){
 const entry=navigationSnapshot(),query=entry.workspace==='explore'?exitViewQuery():new URLSearchParams(navigationQuery||location.hash.slice(1));
 navigationQuery=null;
 if(entry.workspace!=='explore'){
  for(const key of ['exit','ramp'])query.delete(key);
  if(entry.workspace!=='superlatives'||!['gallery','list'].includes(query.get('view')))query.delete('view');
  query.set('workspace',entry.workspace);
 }
 if(entry.section)query.set('area',entry.section);else query.delete('area');
 entry.query=query.toString();entry.key=`${entry.workspace}:${entry.section}:${entry.workspace==='explore'?entry.group:''}`;
 const current=history.state?.parkwayNavigation,method=replace||current?.key===entry.key?'replaceState':'pushState';
 history[method]({parkwayNavigation:entry},'','#'+entry.query);
}
function syncHash(query){
 if(navigationRestoring)return;
 if(query)navigationQuery=new URLSearchParams(query);
 if(!navigationReady||navigationQueued)return;
 navigationQueued=true;
 queueMicrotask(()=>{navigationQueued=false;if(navigationReady&&!navigationRestoring)commitNavigation();});
}
function rememberNavigationScroll(){
 const entry=history.state?.parkwayNavigation;
 if(!navigationReady||navigationRestoring||!entry)return;
 history.replaceState({parkwayNavigation:{...entry,scroll:[scrollX,scrollY]}},'',location.href);
}
function restoreNavigation(saved,query=new URLSearchParams(location.hash.slice(1)),{focus=true}={}){
 const entry=saved?.version===1&&saved.query===query.toString()?saved:null,token=++navigationRestoreToken;
 navigationRestoring=true;navigationQuery=null;
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
 document.body.classList.remove('modal-open');$('tollTooltip').hidden=true;
 const requested=entry?.workspace||query.get('workspace'),exit=entry?.group||query.get('exit');
 const view=['overview','atlas','superlatives','family','compare'].includes(requested)?requested:DATA.groups[exit]?'explore':'overview';
 const area=entry?.section??query.get('area');state.section=countyById.has(area)?area:'';
 state.filters={group:'',direction:'',kind:'',...(entry?.filters||{})};
 if(state.filters.group&&!DATA.groups[state.filters.group])state.filters.group='';
 state.collection=['all','featured','signature'].includes(entry?.collection)?entry.collection:'all';
 state.morph=entry?.atlasMorph===0?0:1;state.morphAnimation=null;
 state.compare=(entry?.compare||[null,null]).slice(0,2).map(fid=>byFID.has(fid)?fid:null);
 state.compareScale=entry?.compareScale==='same'?'same':'fit';
 comparisonOrigin=entry?.comparisonOrigin==='atlas'?'atlas':'explore';galleryOpened=entry?.galleryOpened??false;
 group=DATA.groups[exit]?exit:demoGroup;unfolded=entry?.unfolded??query.get('view')==='unfolded';
 const fid=entry?.selected??Number(query.get('ramp'));selected=unfolded&&byFID.get(fid)?.group===group?fid:null;
 hasUnfolded=entry?.hasUnfolded??unfolded;progress=unfolded?1:0;
 if(view==='explore')showGroup(group,{unfold:unfolded,select:selected});
 else{
  state.group=DATA.groups[entry?.activeGroup]?entry.activeGroup:group;
  state.selected=byFID.has(entry?.activeSelected)?entry.activeSelected:null;
  switchWorkspace(view);
  if(view==='superlatives')window.GSPSuperlatives?.restoreNavigation(entry?.rankings||Object.fromEntries(query));
 }
 refreshSharedControls();
 requestAnimationFrame(()=>{
  if(token!==navigationRestoreToken)return;
  const host=view==='explore'?experience:view==='family'?$('adoptionFamily'):view==='compare'?$('compareDialog'):$(view);
  const target=view==='explore'?$(selected?'simpleSelectedTitle':'simpleExitHeading'):host.querySelector('h2');
  if(target&&focus){target.tabIndex=-1;target.focus({preventScroll:true});}
  const position=entry?.scroll||[0,0];window.scrollTo({left:position[0],top:position[1],behavior:'instant'});
  navigationRestoring=false;navigationQuery=query;commitNavigation(true);
 });
}
window.GSPNavigation={sync:syncHash};
if(skip)skip.addEventListener('click',event=>{const target=document.getElementById(skip.hash.slice(1));if(!target)return;event.preventDefault();target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({behavior:'instant',block:'start'});rememberNavigationScroll();});
window.addEventListener('popstate',event=>restoreNavigation(event.state?.parkwayNavigation));
window.addEventListener('hashchange',()=>{const query=new URLSearchParams(location.hash.slice(1));if(!navigationRestoring&&(query.has('exit')||query.has('workspace')))restoreNavigation(history.state?.parkwayNavigation,query);});
let navigationScrollTimer;window.addEventListener('scroll',()=>{clearTimeout(navigationScrollTimer);navigationScrollTimer=setTimeout(rememberNavigationScroll,120);},{passive:true});
history.scrollRestoration='manual';
function refreshFamilyLink(){
 const count=Number($('adoptionNavCount').textContent)||0;
 $('simpleFamily').hidden=count===0;$('simpleFamily').textContent=`My ramps${count?' · '+count:''}`;
}
function openSimpleDialog(dialog){
 activeDialogFocus=document.activeElement;dialog.showModal();document.body.classList.add('modal-open');
}
function closeSimpleDialog(dialog){
 dialog.close();if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-open');
 if(activeDialogFocus?.isConnected)activeDialogFocus.focus({preventScroll:true});
}
function exitSearchQuery(query){
 return normalSearch(query).replace(/\bcount(?:y|ies)\b/g,'').replace(/\s+/g,' ').trim();
}
function findExitGroups(query){
 const q=exitSearchQuery(query);
 if(!q)return groupOrder;
 if(/^\d+[a-z]?$/.test(q)){
  const numbered=groupOrder.map(id=>({id,numbers:[id,...(DATA.groups[id].source_numbers||[])].map(number=>String(number).toLowerCase())}));
  const exact=numbered.filter(area=>area.numbers.includes(q));
  return (exact.length?exact:numbered.filter(area=>area.numbers.some(number=>number.startsWith(q)))).map(area=>area.id);
 }
 const tokens=q.split(' ');
 return groupOrder.filter(id=>{
  const area=DATA.groups[id];
  const roads=area.fids.map(fid=>byFID.get(fid).road);
  const text=exitSearchQuery([id,groupNames[id],...groupCounties(id),...roads].join(' '));
  return tokens.every(token=>text.includes(token));
 });
}
function findExitRowHTML(id,query){
 const q=exitSearchQuery(query),suffix=/^\d+[a-z]$/.test(q)&&id.toLowerCase()!==q?`Includes Exit ${esc(q.toUpperCase())} · `:'';
 return `<button class="simple-find-row" data-simple-group="${esc(id)}"><strong>${esc(id)}</strong><span>${esc(groupNames[id])}<small>${suffix}${esc(groupCounties(id).join(' / '))}${groupCounties(id).length>1?' counties':' County'}</small></span></button>`;
}
function renderFind(){
 const q=$('simpleSearch').value.trim();
 const matches=findExitGroups(q);
 $('simpleFindCount').textContent=q?`${matches.length} ${matches.length===1?'exit area':'exit areas'} found`:'All Parkway exits, north to south.';
 $('simpleFindList').innerHTML=matches.length?matches.map(id=>findExitRowHTML(id,q)).join(''):'<p class="simple-find-empty">No exits found. Try another number, road or county.</p>';
}
function openFinder(query){
 if(typeof query==='string')$('simpleSearch').value=query;
 renderFind();openSimpleDialog(finder);$('simpleSearch').focus();
}
function submitLandingSearch(event){
 event.preventDefault();
 const query=$('simpleLandingSearch').value.trim(),matches=findExitGroups(query);
 if(matches.length===1)showGroup(matches[0],{focus:true});else openFinder(query);
}
function pickHTML(id){
  const rs=DATA.groups[id].fids.map(fid=>byFID.get(fid)),r=rs.find(item=>item.fid===5687)||rs.find(item=>item.kind==='Exit')||rs[0];
  const p=fit(sourceBounds(r),240,110,14);
  return `<button class="simple-pick" data-simple-group="${esc(id)}"><svg viewBox="0 0 240 110" aria-hidden="true"><path d="${xyPath(r.source_xy,p)}"/></svg><strong>Exit ${esc(id)}</strong><span>${esc(groupNames[id])}</span></button>`;
}
function renderPicks(){
 $('simplePicks').innerHTML=picks.map(pickHTML).join('');
}
switchWorkspace=function(view,options={}){
 rememberNavigationScroll();
 if(['overview','atlas','superlatives','family','compare'].includes(view)){
  if(view==='compare')comparisonOrigin=state.workspace==='atlas'?'atlas':'explore';
  if(animation!==null){cancelAnimationFrame(animation);animation=null;progress=unfolded?1:0;}
  setSimpleNavigation(view);experience.hidden=true;
  if(view==='atlas'){if(!galleryOpened){state.collection='featured';galleryOpened=true;}if(!navigationRestoring)state.morph=1;}
  priorSwitch(view,{scroll:false});syncHash();
  if(options.scroll)(['family','compare'].includes(view)?$(view==='family'?'adoptionFamily':'compareDialog'):$('simpleLanding')).scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});
 }else if(view==='explore')showGroup(state.group,{focus:!!options.scroll,select:state.selected});
 else showGroup(group,{focus:!!options.scroll});
};
$('simpleUnfold').addEventListener('click',()=>animateUnfold(!unfolded));
experience.addEventListener('click',event=>{if(event.target.closest('[data-simple-share]'))shareCurrentExit();});
$('simpleSelectShareURL').addEventListener('click',selectShareLink);
$('simpleNorth').addEventListener('click',()=>stepSimpleGroup('north'));
$('simpleSouth').addEventListener('click',()=>stepSimpleGroup('south'));
$('simpleAnother').addEventListener('click',()=>{const available=picks.filter(id=>id!==group);showGroup(available[Math.floor(Math.random()*available.length)],{focus:true});});
$('closeComparison').addEventListener('click',event=>{event.stopImmediatePropagation();switchWorkspace(comparisonOrigin,{scroll:true});if(comparisonOrigin==='explore')$('simpleUnfold').focus({preventScroll:true});},true);
$('simpleFind').addEventListener('click',openFinder);$('simpleBrowseAll').addEventListener('click',openFinder);
$('simpleFamily').addEventListener('click',()=>switchWorkspace('family',{scroll:true}));
$('simpleBack').addEventListener('click',()=>{if(document.body.dataset.simpleView==='compare'&&comparisonOrigin==='atlas'){switchWorkspace('atlas',{scroll:true});return;}if(document.body.dataset.simpleView==='explore'){switchWorkspace('overview',{scroll:true});return;}state.workspace='explore';state.group=group;state.selected=selected;setSimpleNavigation('explore');experience.hidden=false;for(const id of ['overview','atlas','superlatives','adoptionFamily','compareDialog'])$(id).hidden=true;drawScene();syncHash();experience.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});});
$('simpleStart').addEventListener('click',()=>showGroup(demoGroup,{focus:true}));
$('simpleLandingSearchForm').addEventListener('submit',submitLandingSearch);
landing.querySelector('.simple-view-nav').addEventListener('click',event=>{const button=event.target.closest('[data-simple-workspace]');if(button)switchWorkspace(button.dataset.simpleWorkspace,{scroll:true});});
for(const host of [$('atlas'),$('compareDialog')])for(const event of ['click','change'])host.addEventListener(event,()=>syncHash());
const priorSection=setSharedSection;setSharedSection=function(id){rememberNavigationScroll();priorSection(id);syncHash();};
$('simpleAboutButton').addEventListener('click',()=>openSimpleDialog(about));
$('simpleSearch').addEventListener('input',renderFind);
$('simpleSearch').addEventListener('keydown',event=>{if(event.key==='Enter'){const rows=$('simpleFindList').querySelectorAll('[data-simple-group]');if(rows.length===1){event.preventDefault();rows[0].click();}}});
for(const dialog of [about,finder,shareDialog]){
 dialog.addEventListener('cancel',event=>{event.preventDefault();closeSimpleDialog(dialog);});
 dialog.querySelector('[data-simple-close]').addEventListener('click',()=>closeSimpleDialog(dialog));
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeSimpleDialog(dialog);});
}
for(const host of [$('simplePicks'),$('simpleFindList')])host.addEventListener('click',event=>{const b=event.target.closest('[data-simple-group]');if(!b)return;if(finder.open)closeSimpleDialog(finder);showGroup(b.dataset.simpleGroup,{focus:true});});
new MutationObserver(refreshFamilyLink).observe($('adoptionNavCount'),{childList:true,subtree:true,characterData:true});
let resizeFrame=null,lastCanvasWidth=$('simpleCanvas').clientWidth;new ResizeObserver(entries=>{const width=entries[0].contentRect.width;if(Math.abs(width-lastCanvasWidth)<.5)return;lastCanvasWidth=width;if(resizeFrame!==null)cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{resizeFrame=null;if(document.body.dataset.simpleView==='explore')drawScene();});}).observe($('simpleCanvas'));
refreshFamilyLink();renderPicks();buildLandingDemo();
const openingEntry=history.state?.parkwayNavigation;
restoreNavigation(openingEntry,openingQuery,{focus:false});navigationReady=true;
})();
