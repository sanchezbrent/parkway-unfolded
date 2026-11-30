/* Draft publication credits, limited to the NJ PBS presentation preview. */
(function(){
'use strict';
const body=document.querySelector('#simpleAbout .simple-dialog-body');
if(!body||document.getElementById('aboutCredits'))return;
const credits=document.createElement('section');
credits.id='aboutCredits';credits.className='about-credits';
credits.setAttribute('aria-label','Credits');
credits.innerHTML=`<p>Created by <strong>Brent Sanchez</strong>.</p>
<p>Special thanks: <em>[Names to come]</em>.</p>
<p class="about-credits-sources">Maps and data: NJDOT, Federal Highway Administration and New Jersey Turnpike Authority.</p>`;
const preferences=body.querySelector('.theme-control');
if(preferences)preferences.before(credits);else body.append(credits);
})();
