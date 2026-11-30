/* Draft publication credits, limited to the NJ PBS presentation preview. */
(function(){
'use strict';
const body=document.querySelector('#simpleAbout .simple-dialog-body');
if(!body||document.getElementById('aboutCredits'))return;
const credits=document.createElement('section');
credits.id='aboutCredits';credits.className='about-credits';
credits.setAttribute('aria-labelledby','aboutCreditsTitle');
credits.setAttribute('aria-describedby','aboutCreditsDraft');
credits.innerHTML=`<h3 id="aboutCreditsTitle" tabindex="-1">Credits</h3>
<p class="about-credits-edition" id="aboutCreditsDraft">Parkway Unfolded · NJ PBS preview</p>
<dl class="about-credits-creator"><dt>Created by</dt><dd>Brent Sanchez</dd></dl>
<div class="about-credits-thanks"><h4>Special thanks</h4><p><em>[Names to come]</em></p></div>
<div class="about-credits-sources"><h4>Maps &amp; data</h4><p>NJDOT · Federal Highway Administration · New Jersey Turnpike Authority</p><p>Source dates and links are listed above. Parkway history is linked beside each fact.</p></div>`;
const preferences=body.querySelector('.theme-control');
if(preferences)preferences.before(credits);else body.append(credits);
const jump=document.createElement('a');jump.href='#aboutCreditsTitle';jump.className='about-credits-jump';jump.textContent='View credits';
jump.addEventListener('click',event=>{event.preventDefault();const title=document.getElementById('aboutCreditsTitle');title.focus({preventScroll:true});title.scrollIntoView({block:'start',behavior:'instant'});});
body.firstElementChild.after(jump);
})();
