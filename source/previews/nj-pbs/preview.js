/* Expand the same frame, preserving selections, forms and browser-local ramps. */
(function(){
'use strict';
const shell=document.getElementById('interactive'),frame=document.getElementById('parkwayFrame'),button=document.getElementById('expandInteractive');
let expanded=false,priorScroll=0,priorFocus=null,muted=[];
function frameFocusable(){
 try{return [...frame.contentDocument.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(el=>el.tabIndex>=0&&!el.disabled&&!el.closest('[inert]')&&el.getClientRects().length);}
 catch(error){return [];}
}
function setExpanded(value){
 if(expanded===value)return;
 expanded=value;
 if(value){
  priorScroll=window.scrollY;priorFocus=document.activeElement;
  let child=shell;
  for(let parent=child.parentElement;parent;child=parent,parent=parent.parentElement){
   for(const sibling of parent.children){if(sibling===child||['SCRIPT','STYLE','LINK'].includes(sibling.tagName))continue;muted.push([sibling,sibling.inert]);sibling.inert=true;}
  }
  shell.setAttribute('role','dialog');shell.setAttribute('aria-modal','true');
 }else{
  for(const [element,wasInert] of muted)element.inert=wasInert;muted=[];
  shell.removeAttribute('role');shell.removeAttribute('aria-modal');
 }
 document.body.classList.toggle('expanded',value);shell.classList.toggle('is-expanded',value);
 button.setAttribute('aria-expanded',String(value));button.querySelector('span').textContent=value?'Exit full screen':'Open full screen';
 if(value)button.focus({preventScroll:true});else{window.scrollTo({top:priorScroll,behavior:'instant'});if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});}
}
button.addEventListener('click',()=>setExpanded(!expanded));
document.addEventListener('keydown',event=>{
 if(!expanded)return;
 if(event.key==='Escape'){event.preventDefault();setExpanded(false);}
 if(event.key==='Tab'&&document.activeElement===button){const items=frameFocusable();if(items.length){event.preventDefault();items[event.shiftKey?items.length-1:0].focus();}}
});
frame.addEventListener('load',()=>{
 try{frame.contentDocument.addEventListener('keydown',event=>{
  if(!expanded||frame.contentDocument.querySelector('dialog[open]'))return;
  if(event.key==='Escape'&&!event.defaultPrevented){event.preventDefault();setExpanded(false);}
  if(event.key==='Tab'){const items=frameFocusable(),active=frame.contentDocument.activeElement;if((event.shiftKey&&active===items[0])||(!event.shiftKey&&active===items.at(-1))){event.preventDefault();button.focus();}}
 });}catch(error){/* The packaged preview is same-origin. */}
});
})();
