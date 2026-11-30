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
<p class="about-credits-draft" id="aboutCreditsDraft">Draft — names and roles to confirm.</p>
<dl class="about-credits-list">
<div><dt>Concept, design &amp; development</dt><dd>Brent Sanchez<span class="about-credits-affiliation">NJ PBS</span></dd></div>
<div><dt>Editing</dt><dd class="about-credits-placeholder">[Editor name]</dd></div>
<div><dt>Additional research</dt><dd class="about-credits-placeholder">[Names to add]</dd></div>
<div><dt>Special thanks</dt><dd class="about-credits-placeholder">[Names to add]</dd></div>
</dl>`;
body.append(credits);
const jump=document.createElement('a');jump.href='#aboutCreditsTitle';jump.className='about-credits-jump';jump.textContent='View credits';
jump.addEventListener('click',event=>{event.preventDefault();const title=document.getElementById('aboutCreditsTitle');title.focus({preventScroll:true});title.scrollIntoView({block:'start',behavior:'instant'});});
body.firstElementChild.after(jump);
})();
