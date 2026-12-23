import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'

const html=await readFile(new URL('../src/index.html',import.meta.url),'utf8')
const script=html.split('<script>')[1].split('startRoom().catch')[0]
const inputs={}, storage=new Map()
const document={
  documentElement:{}, querySelectorAll:()=>[],
  body:{dataset:{},classList:{remove(){},contains(){return false}}},
  getElementById(id){
    return inputs[id]??={style:{},showModal(){this.open=true},close(){this.open=false}}
  }
}
function check(language,query,code){
  vm.runInNewContext(script+'\n'+code,{
    document, assert, navigator:{language}, URL,URLSearchParams,
    location:{search:query,href:'https://example.org/'},localStorage:{
      getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)
    }
  })
}
check('en-US','',`
  for(const action of ['login','register','reset']){
    gate(action)
    assert(!/[一-龥]/.test($('access').innerHTML))
  }
  showCode('1234')
  assert($('access').innerHTML.includes('Save your recovery code'))
  enabled=true
  save=()=>{}
  for(const fn of [calendar,accountPanel,settings,quotes,manage,gallery,edit]){
    fn()
    assert(!/[一-龥]/.test(modal.innerHTML),modal.innerHTML)
  }
  modal.close()
  tasks=[['专注',35,2,0,8]]
  chosen=tasks[0]
  line='休息'
  toggle()
  last-=1500
  switchLanguage()
  assert(running&&spent>=1500&&chosen===tasks[0])
  assert.equal($('name').textContent,'专注')
  assert.equal($('quote').textContent,'休息')
  assert.equal(document.documentElement.lang,'zh-CN')
  assert.equal(weekdays()[0],'一')
`)
check('en-US','',"assert(!english)")
check('zh-CN','?lang=en',"assert(english);assert.equal(weekdays()[0],'Mon')")
check('en-US','?lang=zh',"assert(!english)")
console.log('Language and timer checks passed')
check('en-US','',`
  let writes=0
  for(const slot of clockDigits){
    let value=''
    Object.defineProperty(slot,'textContent',{get:()=>value,set:v=>{writes++;value=v}})
  }
  for(let seconds=180*60;seconds>=0;seconds--){
    const digits=String(Math.floor(seconds/60)).padStart(2,'0')+String(seconds%60).padStart(2,'0')
    const before=clockDigits.map(slot=>slot.textContent)
    const expected=digits.padStart(5,' ').split('').filter((v,i)=>before[i]!==v.trim()).length
    writes=0
    for(let i=0;i<4;i++)drawClock(seconds)
    assert.equal(clockDigits.map(slot=>slot.textContent).join(''),digits)
    assert.equal(writes,expected)
  }
`)
console.log('All 10,801 countdown states passed without redundant digit writes')
