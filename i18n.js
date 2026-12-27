const ui = (() => {
  const key='calleSol-language'
  let choice='auto'
  try {
    const saved=localStorage.getItem(key)
    if(saved==='pl'||saved==='en')choice=saved
  } catch {}
  function language(){
    if(choice!=='auto')return choice
    const nav=globalThis.navigator
    const primary=nav?.languages?.[0] || nav?.language || 'en'
    return /^pl(?:[-_]|$)/i.test(primary)?'pl':'en'
  }
  function select(value){
    choice=value==='pl'||value==='en'?value:'auto'
    try {
      if(choice==='auto')localStorage.removeItem(key)
      else localStorage.setItem(key,choice)
    } catch {} // Language switching still works when storage is disabled.
  }
  return {language,select,get choice(){return choice}}
})()
const tr=(pl,en)=>ui.language()==='pl'?pl:en

const englishProducts=[
 'coffee|water|croissant|apple|juice|bread|milk|tea|chocolate|cookie|ice cream|egg|sandwich|doughnut|cupcake|toast|cake|waffle',
 'pear|banana|orange|strawberry|lemon|watermelon|cherry|pineapple|peach|kiwi|mango|coconut|melon|avocado|tomato|carrot|potato|cucumber',
 'pencil|book|backpack|ruler|eraser|notebook|paintbrush|pen|envelope|paper clip|folder|letter|pushpin|calendar|blackboard|map|magnifying glass|computer',
 'ball|teddy bear|car|kite|robot|train|drum|doll|rocket|die|puzzle|balloon|bicycle|airplane|helicopter|guitar|piano|scooter',
 'T-shirt|dress|cap|sock|skirt|shoe|scarf|glove|jacket|hat|boot|handbag|tie|ring|watch|shirt|bikini|coat',
 'bucket|shovel|beach umbrella|towel|swim ring|seashell|boat|starfish|surfboard|fish|crab|octopus|dolphin|turtle|palm tree|sun|wave|castle'
].map(row=>row.split('|'))
const englishLessons=['','First words','Two new words','Pairs','Dos · 2','Bigger orders','More choices','Tres · 3','Three items','Listening','Cuatro · 4','Longer sentences','Change of mind','Cinco · 5','Full tray','Final challenge']
const englishShops=['Café','Fruit & veg','School','Toys','Clothes','Beach']
const englishGifts=['Flowers','Counter cat','Fairy lights','Parrot','Golden crown']
