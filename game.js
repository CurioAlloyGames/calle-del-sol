const $=id=>document.getElementById(id)
const names=['Lucía','Inés','Alba','Sofía']
const captions={
 café:'kawa',agua:'woda',cruasán:'rogalik',manzana:'jabłko',zumo:'sok',
 pan:'chleb',leche:'mleko',té:'herbata',chocolate:'czekolada',
 pera:'gruszka',plátano:'banan',naranja:'pomarańcza',fresa:'truskawka',limón:'cytryna',
 sandía:'arbuz',cereza:'czereśnia',piña:'ananas',melocotón:'brzoskwinia',
 lápiz:'ołówek',libro:'książka',mochila:'plecak',regla:'linijka',goma:'gumka',
 cuaderno:'zeszyt',pincel:'pędzel',bolígrafo:'długopis',sobre:'koperta',
 pelota:'piłka',oso:'miś',coche:'samochód',cometa:'latawiec',robot:'robot',
 tren:'pociąg',tambor:'bębenek',muñeca:'lalka',cohete:'rakieta',
 camiseta:'koszulka',vestido:'sukienka',gorra:'czapka z daszkiem',calcetín:'skarpetka',
 falda:'spódnica',zapato:'but',bufanda:'szalik',guante:'rękawiczka',chaqueta:'kurtka',
 cubo:'wiaderko',pala:'łopatka',sombrilla:'parasol plażowy',toalla:'ręcznik',
 flotador:'koło do pływania',concha:'muszla',barco:'łódka',
 'estrella de mar':'rozgwiazda','tabla de surf':'deska surfingowa'
}
function caption(i,place){
 const pl=i>=9?additions[place*9+i-9][1]:captions[stops[place].words[i]]
 return tr(pl,englishProducts[place][i])
}
function picture(i,place=trip.active){
 return icon(i,place)+'<span class="caption" lang="'+ui.language()+'">'+caption(i,place)+'</span>'
}
const scenes=['plaza.svg','madrid.svg','malaga.svg']
const modal=document.querySelector('dialog')
const seals=()=>trip.places.filter(p=>p?.stars).length
const availableNext=()=>trip.places.findIndex(s=>!s)
const gifts=[
 ['Kwiaty','🌻',20],['Kot na ladzie','🐈',45],['Kolorowe lampki','💡',60],['Papuga','🦜',75],['Złota korona','👑',120]
]
let tray=[],order,done=false,speaker,phrase,offer=false
cafeSpeech.enabled=trip.auto
cafeSpeech.speed=trip.speed
cafeSpeech.alternate=!!trip.alternate
$('silent').onclick=()=>{
 trip.auto=trip.voice=false
 cafeSpeech.enabled=false
 if($('reveal'))$('order').textContent=phrase
 $('welcome').close()
 save()
}
function react(mood,text,read=true){
 $('scene').dataset.mood=mood
 $('guest').innerHTML=guest(speaker,mood)
 $('order').textContent=phrase=text
 if(read)cafeSpeech.say(text,speaker)
}
function header(){
 document.querySelector('h1').textContent=here().name
 $('city').textContent=here().city
 document.body.style.setProperty('--stripe',here().color)
 $('scene').style.backgroundImage='url('+scenes[Math.floor(trip.active/2)]+')'
 $('postcard').style.backgroundImage=$('scene').style.backgroundImage
 $('money').textContent=trip.cash
 $('level').textContent=tr('Poziom ','Level ')+state.level
 $('xp').textContent=state.stars===5?tr('Brawo!','Well done!'):test()?state.trial+'/'+needed()+' ✓':state.xp+'/30 XP'
 $('fill').style.width=(test()?100*state.trial/needed():100*state.xp/30)+'%'
 $('stars').textContent=mark(state)
 const next=availableNext()
 $('map').classList.toggle('ready',next>0&&ready(next))
 $('goal').textContent=test()?tr('Próba o gwiazdkę','Star challenge'):state.stars===5?tr('Komplet!','All done!'):!state.stars?tr('Zdobądź pierwszą ★','Earn your first ★'):tr('Dalej · ','Next · ')+(state.level%3===0?tr('Próba','Challenge'):tr(lessons,englishLessons)[state.level+1])
 $('combo').textContent=tr('🔥 Seria ','🔥 Streak ')+trip.combo
 $('decor').innerHTML=trip.bought.filter(i=>i!==2&&i!==4).map(i=>'<span>'+gifts[i][1]+'</span>').join('')
 $('scene').classList.toggle('lights',trip.bought.includes(2))
 $('scene').classList.toggle('royal',trip.bought.includes(4))
}
function renderTray(){
 $('items').innerHTML=Array.from({length:traySize()},(_,j)=>j<tray.length?`<button ${done?'disabled':''} aria-label="${tr('Usuń ','Remove ')}${here().words[tray[j]]}">${icon(tray[j])}</button>`:`<button disabled aria-label="${tr('Puste miejsce','Empty slot')}"></button>`).join('')
 Array.from($('items').children).forEach((el,j)=>el.onclick=()=>{tray.splice(j,1);renderTray()})
 $('undo').disabled=done||!tray.length
 $('serve').disabled=!done&&!tray.length
 for(const el of $('products').children)el.disabled=done||tray.length===traySize()
}
function showHint(){
 order.hint=true
 $('order').textContent=order.text
 $('clue').innerHTML=order.target.map(i=>icon(i)).join('')
 $('status').textContent=tr('Trening bez nagród i kar. Dopasuj tacę do obrazków.','Practice round. Match the pictures on your tray. No rewards or penalties.')
 save()
}
function start(read=true){
 done=offer=false
 tray=[]
 order=state.order??generate()
 state.order=order
 save()
 header()
 speaker=customer(order)
 $('name').textContent=order.test?'★ Inés':names[speaker]
 $('reward').replaceChildren()
 react('neutral',order.text,read)
 $('clue').innerHTML=`<button title="${tr('Trening bez nagród i kar','Practice without rewards or penalties')}">${tr('Podpowiedź · trening','Hint · practice')}</button>`
 $('clue').firstChild.onclick=showHint
 $('serve').textContent=tr('Podaj →','Serve →')
 $('status').textContent=order.test?tr('Próba o gwiazdkę • ','Star challenge • ')+(state.trial+1)+tr(' z ',' of ')+needed():tr('Kliknij obrazek, a potem „Podaj”. Kliknięcie na tacy usuwa produkt.','Tap a picture, then tap Serve. Tap an item on the tray to remove it.')
 if(order.listen&&cafeSpeech.enabled){
   $('order').innerHTML=`<button id="reveal">${tr('♫ Pokaż tekst','♫ Show text')}</button>`
   $('reveal').onclick=()=>{$('order').textContent=phrase;order.listen=false;save()}
 }
 if(order.number){
   const n=order.number
   $('clue').innerHTML='<b class="number">'+n+' · '+numbers[n]+'</b>'+order.target.map(i=>icon(i)).join('')
   $('status').textContent=tr('Policz obrazki. Kliknij produkt ','Count the pictures. Tap the item ')+(n===1?tr('raz','once'):n+tr(' razy',' times'))+tr(' i podaj. Bez kar.',' and serve. No penalties.')
 }else if(order.intro){
   $('clue').innerHTML=icon(order.target[0])+'<span>'+tr('Nowe słowo','New word')+'</span>'
   $('status').textContent=tr('Kliknij podświetlony obrazek i podaj. Tu nie tracisz punktów.','Tap the highlighted picture, then Serve. You can’t lose points here.')
 }else if(order.hint)showHint()
 const available=order.buttons??menu()
 $('products').style.setProperty('--count',available.length)
 $('products').dataset.size=available.length
 $('products').innerHTML=available.map(i=>`<button class="${order.intro&&i===order.target[0]?'focus':''}" lang="es" aria-label="${here().words[i]}">${picture(i)}${showSpanish(i)?here().words[i]:''}</button>`).join('')
 Array.from($('products').children).forEach((el,i)=>el.onclick=()=>{
   const p=available[i]
   tray.push(p);renderTray()
   if(trip.voice)cafeSpeech.product(here().words[p])
 })
 renderTray()
}
function complaint(extra,missing){
 const i=extra[0]??missing[0]
 if(!extra.length){
   const n=count(missing,i)
   return (n===1?'Me falta ':'Me faltan ')+quantity(i,n)+'.'
 }
 const n=count(order.target,i)
 if(n)return 'Solo pedí '+quantity(i,n)+'.'
 return 'No he pedido eso. Quería '+describe(order.target)+'.'
}
$('listen').onclick=()=>cafeSpeech.say(phrase,speaker,true)
$('undo').onclick=()=>{tray.pop();renderTray()}
$('serve').onclick=()=>{
 if(done){if(offer)showMap();else start();return}
 if(!tray.length)return
 done=true
 const r=settle(order,tray)
 save()
 const thanks=['¡Perfecto! ¡Muchas gracias!','¡Genial, gracias!','¡Qué bien! ¡Mil gracias!','¡Justo lo que quería! Gracias.']
 const practice=order.intro||order.hint
 if(r.ok){
   react('happy',r.star?'¡Excelente! Te doy una estrella.':thanks[speaker])
   $('clue').textContent=practice?'¡Muy bien!':'+'+r.cash+' €'+(r.xp?'   +'+r.xp+' XP':'')
 }else{
   react(practice||trip.gentle?'sad':'angry',practice?'Quería '+describe(order.target)+'.':complaint(r.extra,r.missing))
   $('clue').innerHTML=order.target.map(i=>icon(i)).join('')
   $('guest').classList.add('leaving')
 }
 const result=document.createElement('span')
 result.className=r.ok?'won':'lost'
 result.textContent=practice?(order.number?numbers[order.number]:order.intro?here().words[order.target[0]]:tr('Trening','Practice')):r.ok?(r.star?tr('★ Brawo!','★ Well done!'):'+'+r.cash+' €'):trip.gentle?'0 €':r.cash+' €  ·  '+r.xp+' XP'
 $('reward').replaceChildren(result)
 if(r.ok&&(r.star||(!practice&&trip.combo%5===0)))celebrate()
 const next=availableNext()
 offer=!!(r.star&&state.stars===1)
 $('status').textContent=r.news||(tr('Jeszcze ','Only ')+(5-trip.combo%5)+tr(' do premii za serię.',' more for a streak bonus.'))
 if(offer)$('status').textContent=next<0?tr('Masz komplet pieczątek! Otwórz mapę.','You have all the stamps! Open the map.'):tr('Nowa pieczątka! Na mapie czeka ','New stamp! Open the map to visit ')+stops[next].name+'.'
 if(r.star&&trip.places.every(p=>p?.stars===5)){
   offer=true
   $('status').textContent=tr('¡Bravo! Wszystkie 30 gwiazdek jest Twoje!','¡Bravo! You earned all 30 stars!')
 }
 header()
 renderTray()
 $('serve').textContent=offer?tr('Mapa →','Map →'):tr('Dalej →','Next →')
}
function celebrate(){
 for(let i=0;i<24;i++){
   const dot=document.createElement('i')
   dot.className='confetti'
   dot.style.cssText='left:'+Math.random()*98+'%;background:'+pick(['#f5465e','#ffca26','#0a977f','#91deff'])+';animation-delay:'+Math.random()*.55+'s'
   $('scene').append(dot)
   setTimeout(()=>dot.remove(),2300)
 }
}
function panel(title,html,wide=false){
 cafeSpeech.stop()
 modal.classList.toggle('wide',wide)
 $('content').innerHTML='<h2>'+title+'</h2>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('close').onclick=()=>{cafeSpeech.stop();modal.close()}
modal.oncancel=()=>cafeSpeech.stop()
modal.onclose=()=>{if(offer){offer=false;$('serve').textContent=tr('Dalej →','Next →')}}
function showMap(){
 const total=seals()
 const message=trip.places.every(p=>p?.stars===5)?tr('🏆 ¡Enhorabuena! Cała trasa ukończona. Masz 30 gwiazdek i 108 słów w albumie.','🏆 ¡Enhorabuena! Trip complete. You have 30 stars and 108 words in your album.'):total===6?tr('¡Enhorabuena! Masz wszystkie pieczątki. Zdobądź po pięć gwiazdek w każdym miejscu.','¡Enhorabuena! You have all the stamps. Earn five stars at each stop.'):tr('Pierwsza gwiazdka daje pieczątkę. Z nią i monetami otworzysz kolejne miejsce.','Your first star earns a stamp. Use it and your coins to unlock the next stop.')
 panel('☀ Calle del Sol',`<div class="summary"><span>${tr('Pieczątki ','Stamps ')}${total}/6</span><span>${trip.cash} €</span></div><p>${message}</p><div id="route"></div>`,true)
 scenes.forEach((image,j)=>{
   const city=document.createElement('section')
   city.innerHTML=`<h3 style="background-image:url(${image})"><span>${stops[j*2].city}</span></h3>`
   $('route').append(city)
   for(const i of [j*2,j*2+1]){
     const place=trip.places[i],stop=stops[i],btn=document.createElement('button')
     const label=place?(i===trip.active?tr('Tu jesteś','You’re here'):tr('Odwiedź','Visit')):ready(i)?tr('Otwórz · ','Unlock · ')+price[i]+' €':!trip.places[i-1]?.stars?tr('★ w ','★ at ')+stops[i-1].name:tr('Brakuje ','Still need ')+(price[i]-trip.cash)+' €'
     btn.disabled=!place&&!ready(i)
     btn.className=i===trip.active?'current':place?'open':''
     btn.innerHTML=`${place?.stars?'<i class="seal">✓</i>':''}${icon([0,5,2,8,2,2][i],i)}<div><strong>${stop.name}</strong><small>${tr(stop.tag,englishShops[i])} · ${place?.stats.filter(s=>s.seen).length||0}/18</small>${place?'<b>'+mark(place)+'</b>':'<b>'+price[i]+' €</b>'}</div><span>${label}</span>`
     btn.onclick=()=>{
       if(!visit(i))return
       if(btn.className==='current'&&!done){modal.close();return}
       offer=false
       modal.close()
       start()
     }
     city.append(btn)
   }
 })
}
$('map').onclick=showMap
$('goals').onclick=()=>{
 panel(tr('Gwiazdy • ','Stars • ')+here().name,`<div class="summary">${mark(state)}${tr(' · Poziom ',' · Level ')}${state.level}</div>
 <p>${tr('Trzy samodzielne trafienia dają poziom. Co trzeci poziom przychodzi Inés. Obsłuż ją poprawnie ','Level up with three correct orders without hints. Inés visits every third level. Get ')}${needed()}${tr(' razy z rzędu, aby zdobyć gwiazdkę i 20 €.',' orders right in a row to earn a star and €20.')}</p>
 <p>${tr('Rekord serii: ','Best streak: ')}${trip.best}${tr('. Co pięć trafień dostajesz dodatkowe 5 €.','. Earn an extra €5 for every five correct orders in a row.')}</p>
 <button id="travel">${tr('Zobacz mapę →','View map →')}</button><br><br>`+
 tr(lessons,englishLessons).slice(1).map((label,i)=>`<div class="step ${state.level===i+1?'here':''}">${i+1}. ${label} ${i%3===2?'★':''} ${state.level>i+1||state.stars===5?'✓':''}</div>`).join(''))
 $('travel').onclick=showMap
}
$('help').onclick=()=>{
 panel(tr('Jak grać?','How to play'),`<div id="settingsLanguage"></div><button id="audioTools">${tr('Sprawdź dźwięk','Test sound')}</button><p>${tr('Posłuchaj i kliknij obrazki. Dwie sztuki? Kliknij dwa razy. Zdejmij przedmiot, klikając go na tacy. Masz jedną próbę.','Listen and tap the pictures. Two items? Tap twice. Tap an item on the tray to remove it. You get one try.')}</p>
 <p>${tr('Na półce mieści się do 9 z 18 produktów. Hiszpański podpis znika po trafieniu i wraca po pomyłce. Nowe słowa, liczby i podpowiedzi to nauka bez nagród i kar. „Powtórz” możesz naciskać do woli.','The shelf shows up to 9 of 18 items. Spanish labels disappear after a correct answer and return after a mistake. New words, numbers and hints are for practice, with no rewards or penalties. Tap Replay as often as you like.')}</p>
 <label><input id="gentle" type="checkbox"> ${tr('Łagodna gra','Gentle mode')}</label>
 <small>${tr('Włączona • błąd przerywa serię, próba trwa 3 zamówienia.','On • A mistake breaks your streak. Each challenge takes 3 orders.')}<br>${tr('Wyłączona • tracisz też do 3 € i 10 XP, próba trwa 5 zamówień.','Off • You also lose up to €3 and 10 XP. Each challenge takes 5 orders.')}</small>
 <label><input type="checkbox" id="auto"> ${tr('Czytaj dialogi','Play dialogue automatically')}</label>
 <label><input type="checkbox" id="voice"> ${tr('Wymawiaj nazwy obrazków','Say item names when tapped')}</label>
 <label>${tr('Tempo ','Speed ')}<select id="speed"><option value="0.8">${tr('Wolniej','Slower')}</option><option value="1">${tr('Normalnie','Normal')}</option><option value="1.15">${tr('Szybciej','Faster')}</option></select></label>
 <p><button id="testVoice">${tr('♫ Test głosu','♫ Test voice')}</button></p>
 <label><input id="alternate" type="checkbox"> ${tr('Alternatywny głos systemowy (awaryjny)','Alternative system voice (backup)')}</label>
 <small id="voiceReport" role="status"></small>
 <p><small>${tr('Podróż zapisuje się w tej przeglądarce.','This browser saves your progress.')}</small></p>`)
 languagePicker($('settingsLanguage'))
 $('voiceReport').textContent=tr('Gra ma własne nagrania AI. Jeśli nic nie słyszysz, sprawdź głośność multimediów i wybierz „Sprawdź dźwięk”.','The game uses AI voice recordings. If you hear nothing, check your media volume and tap Test sound.')
 $('audioTools').onclick=audioTools
 $('testVoice').onclick=()=>cafeSpeech.say('¡Hola! Un café, por favor.',0,true)
 $('alternate').checked=cafeSpeech.alternate
 $('alternate').onchange=e=>{
   trip.alternate=cafeSpeech.alternate=e.target.checked
   save()
   cafeSpeech.testSystem()
 }
 for(const id of ['auto','voice','gentle']){
   $(id).checked=trip[id]
   $(id).onchange=e=>{
     trip[id]=e.target.checked
     if(id==='auto'){
       cafeSpeech.enabled=trip.auto
       if(trip.auto)cafeSpeech.say(phrase,speaker)
       else if($('reveal'))$('order').textContent=phrase
     }
     if(id==='gentle'){
       for(const p of trip.places)if(p)p.trial=0
       header()
       if(!done&&order.test)$('status').textContent=tr('Próba o gwiazdkę • 1 z ','Star challenge • 1 of ')+needed()
     }
     save()
   }
 }
 $('speed').value=trip.speed
 $('speed').onchange=e=>{cafeSpeech.speed=trip.speed=Number(e.target.value);save()}
}
function shop(){
 panel(tr('Pamiątki','Souvenirs'),`<div class="summary">${tr('Portfel · ','Wallet · ')}${trip.cash} €</div><p>${tr('Ozdoby zostają z Tobą w każdym mieście. Monety przydadzą się też na mapie.','Decorations travel with you to every city. Save some coins to unlock places on the map.')}</p>`)
 gifts.forEach(([name,emoji,cost],i)=>{
   const owned=trip.bought.includes(i)
   const btn=document.createElement('button')
   btn.className='buy'
   btn.textContent=emoji+' '+tr(name,englishGifts[i])+' · '+(owned?tr('Masz ✓','Owned ✓'):cost+' €')
   btn.disabled=owned||trip.cash<cost
   btn.onclick=()=>{trip.cash-=cost;trip.bought.push(i);save();header();shop()}
   $('content').append(btn)
 })
}
$('shop').onclick=shop
function album(place){
 const seen=trip.places.reduce((sum,p)=>sum+(p?.stats.filter(s=>s.seen).length||0),0)
 panel(tr('Słowa · ','Words · ')+seen+'/108',`<button id="review">${tr('♫ Powtórka ze słuchu','♫ Listening practice')}</button><p>${tr('Kliknij obrazek i posłuchaj. Gwiazdki pokazują, jak często trafiasz.','Tap a picture to listen. Stars show how well you know each word.')}</p><div id="tabs"></div><div id="cards"></div>`)
 $('review').disabled=seen<3
 if(seen<3)$('review').textContent=tr('Powtórka od 3 słów','Unlock review at 3 words')
 $('review').onclick=review
 trip.places.forEach((p,i)=>{
   if(!p)return
   const tab=document.createElement('button')
   tab.textContent=stops[i].name
   if(i===place)tab.className='selected'
   tab.onclick=()=>album(i)
   $('tabs').append(tab)
 })
 stops[place].words.forEach((word,i)=>{
   const card=document.createElement('button')
   const stat=trip.places[place].stats[i]
   card.disabled=!stat.seen
   card.innerHTML=card.disabled?'?':picture(i,place)+word+'<br><small>'+'★'.repeat(stat.score)+'☆'.repeat(5-stat.score)+'</small>'
   card.onclick=()=>cafeSpeech.say(word,speaker,true)
   $('cards').append(card)
 })
}
$('album').onclick=()=>album(trip.active)
let testContext
function audioTools(){
 panel(tr('Sprawdź dźwięk','Test sound'),`
 <p>${tr('Dotknij po kolei trzech przycisków. Po każdym odczekaj kilka sekund.','Tap each button in order. Wait a few seconds between taps.')}</p>
 <div style="display:flex;flex-wrap:wrap;gap:10px">
 <button id="tone">${tr('1. Sygnał','1. Tone')}</button><button id="polish">${tr('2. Polski (system)','2. English (system)')}</button>
 <button id="spanish">${tr('3. Hiszpański (MP3)','3. Spanish (MP3)')}</button></div>
 <label><input id="alternate" type="checkbox"> ${tr('Alternatywny głos systemowy (awaryjny)','Alternative system voice (backup)')}</label>
 <p>${tr('Przeglądarka zgłasza start i koniec, ale nie wie, czy było słychać dźwięk. Zaznacz, co słyszysz.','The browser reports when playback starts and ends. Only you can tell if it was audible. Select what you heard.')}</p>
 <div id="heard" style="display:flex;gap:10px;flex-wrap:wrap">
 <label><input type="checkbox" value="${tr('sygnał','tone')}">${tr('Sygnał','Tone')}</label>
 <label><input type="checkbox" value="${tr('PL','EN')}">${tr('Polski','English')}</label>
 <label><input type="checkbox" value="ES">${tr('Hiszpański','Spanish')}</label></div>
 <button id="copyReport">${tr('Kopiuj raport','Copy report')}</button>
 <pre id="soundLog" style="white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.35 monospace;background:#fffaf0;padding:10px;border-radius:12px;user-select:text"></pre>
 <small>${tr('Raport jest tylko tutaj. Możesz go skopiować lub zrobić zrzut ekranu.','This report stays on your device. Copy it or take a screenshot.')}</small>`)
 cafeSpeech.log()
 $('tone').onclick=async()=>{
   cafeSpeech.stop()
   try{
     const Context=window.AudioContext||window.webkitAudioContext
     testContext??=new Context()
     const ctx=testContext
     cafeSpeech.log(tr('Sygnał: ','Tone: ')+ctx.state)
     if(ctx.state!=='running')await ctx.resume()
     const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
     osc.frequency.setValueAtTime(523,t)
     osc.frequency.setValueAtTime(659,t+.32)
     gain.gain.setValueAtTime(0,t)
     gain.gain.linearRampToValueAtTime(.12,t+.03)
     gain.gain.linearRampToValueAtTime(0,t+.75)
     osc.connect(gain).connect(ctx.destination)
     osc.onended=()=>{osc.disconnect();gain.disconnect();cafeSpeech.log(tr('Sygnał: koniec, ','Tone ended, ')+ctx.state)}
     osc.start(t)
     osc.stop(t+.76)
   }catch(e){cafeSpeech.log(tr('Sygnał: ','Tone: ')+e.name)}
 }
 $('polish').onclick=cafeSpeech.polish
 $('spanish').onclick=()=>cafeSpeech.say('¡Hola! Un café, por favor.',0,true)
 $('alternate').checked=cafeSpeech.alternate
 $('alternate').onchange=e=>{
   trip.alternate=cafeSpeech.alternate=e.target.checked
   save()
   cafeSpeech.testSystem()
 }
 $('copyReport').onclick=async()=>{
   const heard=Array.from($('heard').querySelectorAll('input:checked'),el=>el.value)
   const answer=tr('Zaznaczone: ','Heard: ')+(heard.join(', ')||tr('brak','none'))
   const btn=$('copyReport')
   try{
     await navigator.clipboard.writeText(cafeSpeech.diagnostics()+'\n'+answer)
     btn.textContent=tr('Skopiowano ✓','Copied ✓')
   }catch{
     btn.textContent=tr('Zaznacz tekst lub zrób zrzut','Select the text or take a screenshot')
     $('soundLog').textContent=cafeSpeech.diagnostics()+'\n'+answer
   }
 }
}
function languagePicker(container){
 const label=document.createElement('label')
 label.className='language'
 label.innerHTML='<span>'+tr('Język gry','Game language')+'</span><select><option value="auto">Auto · '+tr('przeglądarka','browser')+'</option><option value="pl" lang="pl">Polski</option><option value="en" lang="en">English</option></select>'
 const select=label.querySelector('select')
 select.value=ui.choice
 select.onchange=()=>{
   ui.select(select.value)
   applyLanguage()
   if(modal.open)$('help').click()
   document.querySelector('dialog[open] .language select')?.focus()
 }
 container.replaceChildren(label)
}
function applyLanguage(){
 document.documentElement.lang=ui.language()
 $('map').textContent=tr('Mapa','Map')
 $('album').textContent=tr('Słowa','Words')
 $('shop').textContent=tr('Sklep','Shop')
 $('help').ariaLabel=tr('Jak grać i ustawienia','How to play and settings')
 $('listen').ariaLabel=tr('Powtórz wypowiedź','Replay dialogue')
 $('listen').lastChild.textContent=tr(' Powtórz',' Replay')
 $('undo').ariaLabel=$('undo').title=tr('Cofnij','Undo')
 $('close').ariaLabel=tr('Zamknij','Close')
 document.querySelector('.tray .label').textContent=tr('Taca','Tray')
 document.querySelector('#welcome p').textContent=tr('Posłuchaj po hiszpańsku, kliknij obrazek i podaj. Zbierz sześć pieczątek z podróży!','Listen in Spanish, tap the pictures and serve the order. Collect six stamps on your trip!')
 $('silent').textContent=tr('Graj bez dźwięku','Play without sound')
 $('begin').textContent=tr('Zaczynamy z dźwiękiem →','Play with sound →')
 languagePicker($('welcomeLanguage'))
 if(!order)return
 $('audioNotice').textContent=''
 if(!done){
   const items=tray
   start(false)
   tray=items
 }else{
   header()
   $('serve').textContent=offer?tr('Mapa →','Map →'):tr('Dalej →','Next →')
   $('status').textContent=tr('Zmieniono język gry.','Game language changed.')
   $('reward').replaceChildren()
   const buttons=order.buttons??menu()
   $('products').querySelectorAll('.caption').forEach((el,j)=>{
     el.lang=ui.language()
     el.textContent=caption(buttons[j],trip.active)
   })
 }
 renderTray()
}
applyLanguage()
window.addEventListener('languagechange',()=>{
 if(ui.choice==='auto' && document.documentElement.lang!==ui.language()){
   applyLanguage()
   if(modal.open)$('help').click()
 }
})
if(new URLSearchParams(location.search).get('audio')==='1'){
 start(false)
 audioTools()
}else if(cafeSpeech.android || typeof recordedSpeech!=='undefined'){
 // Run speak() inside the first real tap, even if getVoices() is still empty.
 const welcome=$('welcome')
 $('begin').onclick=()=>{
   if(!trip.auto&&!trip.voice)trip.voice=true
   trip.auto=cafeSpeech.enabled=true
   welcome.close()
   cafeSpeech.say(phrase,speaker)
   save()
 }
 welcome.oncancel=e=>e.preventDefault()
 start(false)
 welcome.showModal()
}else start()
function review(){
 const all=[]
 trip.places.forEach((place,j)=>place?.stats.forEach((stat,i)=>{
   if(stat.seen)all.push({i,j,word:stops[j].words[i],score:stat.score})
 }))
 const deck=shuffle(all).sort((a,b)=>a.score-b.score).slice(0,5)
 let turn=0,points=0
 function question(){
   if(turn===deck.length){
     panel('¡Bravo!',`<div class="summary">${tr('Rozpoznane słowa · ','Words recognized · ')}${points}/${deck.length}</div><p>${tr('Jeszcze jedna runda?','Another round?')}</p><button id="review">${tr('Jeszcze raz','Play again')}</button> <button id="back">Album</button>`)
     $('review').onclick=review
     $('back').onclick=()=>album(trip.active)
     return
   }
   const goal=deck[turn]
   const choices=shuffle([goal,...shuffle(all.filter(x=>x!==goal)).slice(0,2)])
   panel(tr('Posłuchaj · ','Listen · ')+(turn+1)+'/'+deck.length,`<button id="again">${tr('♫ Powtórz','♫ Replay')}</button> <button id="showWord">${tr('Pokaż słowo','Show word')}</button><p id="question">${tr('Wybierz obrazek.','Choose a picture.')}</p><div id="choices"></div><button hidden id="nextWord">${tr('Dalej →','Next →')}</button>`)
   $('again').onclick=()=>cafeSpeech.say(goal.word,speaker,true)
   $('showWord').onclick=()=>{$('question').textContent=goal.word}
   $('question').lang='es'
   $('again').click()
   choices.forEach(item=>{
     const btn=document.createElement('button')
     btn.innerHTML=picture(item.i,item.j)
     btn.setAttribute('aria-label',item.word)
     btn.onclick=()=>{
       const right=item===goal
       if(right)points++
       else btn.classList.add('wrong')
       Array.from($('choices').children).forEach((el,k)=>{
         el.disabled=true
         if(choices[k]===goal){el.classList.add('right');el.append('✓')}
       })
       $('question').textContent=(right?'¡Muy bien! ':'')+goal.word
       $('again').click()
       $('nextWord').hidden=false
       $('nextWord').onclick=()=>{turn++;question()}
     }
     $('choices').append(btn)
   })
 }
 question()
}
