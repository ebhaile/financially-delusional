import React, {useMemo, useRef, useState} from 'react'
import Papa from 'papaparse'
import {AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell} from 'recharts'
import {ArrowDownRight, ArrowUpRight, Flame, Upload, Wallet, TrendingUp, Sparkles, RotateCcw, ShieldAlert} from 'lucide-react'

const demo = [
 ['2026-11-02','Paycheque',-1850,'Income'],['2026-11-03','Rent',850,'Housing'],['2026-11-04','Grocery store',92.40,'Groceries'],
 ['2026-11-05','Food delivery',38.70,'Food & coffee'],['2026-11-06','Coffee shop',8.25,'Food & coffee'],['2026-11-07','Sneakers',129.99,'Shopping'],
 ['2026-11-09','Streaming subscription',18.99,'Subscriptions'],['2026-11-11','Food delivery',42.10,'Food & coffee'],['2026-11-12','Gas station',65,'Transport'],
 ['2026-11-14','Sportsbook',50,'Entertainment'],['2026-11-15','Restaurant',74.50,'Food & coffee'],['2026-11-17','Phone bill',65,'Bills'],
 ['2026-11-19','Online shopping',89.99,'Shopping'],['2026-11-21','Paycheque',-1850,'Income'],['2026-11-22','Food delivery',31.20,'Food & coffee'],
 ['2026-11-24','Gym',42,'Health & fitness'],['2026-11-26','Game purchase',79.99,'Entertainment'],['2026-11-28','Groceries',110.20,'Groceries']
].map((x,i)=>({id:i+1,date:x[0],description:x[1],amount:x[2],category:x[3]}))
const colors=['#a78bfa','#38bdf8','#f59e0b','#fb7185','#34d399','#f97316','#818cf8']
const money=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(n)
function categoryFor(s){
 const x=s.toLowerCase()
 if(/pay|salary|deposit|income/.test(x)) return 'Income'
 if(/rent|mortgage/.test(x)) return 'Housing'
 if(/grocery|walmart|costco|market/.test(x)) return 'Groceries'
 if(/uber eats|doordash|skip|restaurant|coffee|cafe|mcdonald|food/.test(x)) return 'Food & coffee'
 if(/netflix|spotify|subscription|prime/.test(x)) return 'Subscriptions'
 if(/gas|uber|transit|parking/.test(x)) return 'Transport'
 if(/bet|casino|sportsbook|game/.test(x)) return 'Entertainment'
 if(/gym|pharmacy|fitness/.test(x)) return 'Health & fitness'
 if(/phone|internet|hydro|bill/.test(x)) return 'Bills'
 return 'Shopping'
}
function App(){
 const [tx,setTx]=useState(demo),[tab,setTab]=useState('Overview'),[toast,setToast]=useState(''),[goal,setGoal]=useState(500),[roast,setRoast]=useState(''),[loading,setLoading]=useState(false)
 const fileRef=useRef(null)
 const totals=useMemo(()=>{
  const income=tx.filter(t=>t.amount<0||t.category==='Income').reduce((a,t)=>a+Math.abs(t.amount),0)
  const expenses=tx.filter(t=>t.amount>0&&t.category!=='Income').reduce((a,t)=>a+t.amount,0)
  const by={}; tx.filter(t=>t.amount>0&&t.category!=='Income').forEach(t=>by[t.category]=(by[t.category]||0)+t.amount)
  const categories=Object.entries(by).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value)
  const food=by['Food & coffee']||0, shopping=by.Shopping||0, entertainment=by.Entertainment||0
  const score=Math.min(99,Math.round((food+shopping+entertainment)/Math.max(income,1)*220+35))
  return {income,expenses,net:income-expenses,categories,score}
 },[tx])
 const roastText=useMemo(()=>{
  const top=totals.categories[0]
  if(!top)return 'Upload transactions and I will provide a lovingly disrespectful reality check.'
  const lines={
   'Food & coffee':`You spent ${money(top.value)} on food and coffee. Your kitchen is starting to feel like an Airbnb you never visit.`,
   Shopping:`${money(top.value)} on shopping? Your packages have a more active social life than you do.`,
   Entertainment:`${money(top.value)} on entertainment. At least your bank account got a thrilling horror story.`,
   Groceries:`${money(top.value)} on groceries. Please confirm the food made it out of the shopping bags.`,
  }
  return lines[top.name]||`Your biggest category is ${top.name} at ${money(top.value)}. The numbers have requested a meeting.`
 },[totals])
 const chartData=totals.categories.slice(0,6)
 const loadDemo=()=>{setTx(demo);setToast('Fictional demo data loaded.');setTab('Overview')}
 const importCSV=f=>{
  if(!f)return
  Papa.parse(f,{header:true,skipEmptyLines:true,complete:r=>{
   const rows=r.data.map((row,i)=>{
    const desc=row.description||row.Description||row.merchant||row.Merchant||row.name||row.Name||'Unknown transaction'
    const raw=Number(String(row.amount||row.Amount||row.value||'0').replace(/[$,]/g,''))
    const date=row.date||row.Date||new Date().toISOString().slice(0,10)
    const category=row.category||row.Category||categoryFor(desc)
    const type=String(row.type||row.Type||'').toLowerCase()
    let amount=raw
    if(type==='income'&&amount>0) amount=-amount
    if(type==='expense'&&amount<0) amount=Math.abs(amount)
    return {id:Date.now()+i,date,description:desc,amount,category:category==='Income'?'Income':(amount<0?'Income':category)}
   }).filter(x=>Number.isFinite(x.amount)&&x.amount!==0)
   if(rows.length){setTx(rows);setToast(`Imported ${rows.length} transactions.`);setTab('Overview')}else setToast('No usable rows found. Check date, description and amount columns.')
  }})
 }
 const generateRoast=async()=>{
  setLoading(true);setRoast('')
  try{
   const res=await fetch('http://localhost:8000/roast',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({income:totals.income,expenses:totals.expenses,categories:totals.categories})})
   if(!res.ok)throw new Error()
   const data=await res.json();setRoast(data.roast)
  }catch{setRoast(roastText+' (Demo roast — connect the optional AI backend for generated commentary.)')}
  finally{setLoading(false)}
 }
 const nav=['Overview','Transactions','Reality Check']
 return <div className="app">
  <aside className="sidebar"><div className="brand"><div className="brandIcon"><Flame size={21}/></div><div><b>financially</b><strong>delusional.</strong></div></div>
   <div className="sideLabel">YOUR MONEY, YOUR PROBLEM</div>{nav.map(n=><button key={n} className={`nav ${tab===n?'active':''}`} onClick={()=>setTab(n)}>{n==='Overview'?<Wallet size={17}/>:n==='Transactions'?<TrendingUp size={17}/>:<Flame size={17}/>} {n}</button>)}
   <div className="sideBottom"><div className="avatar">FD</div><div><b>Demo account</b><small>Local session</small></div></div>
  </aside>
  <main className="main">
   <header><div><div className="eyebrow">PERSONAL FINANCE, WITHOUT THE DELUSION</div><h1>{tab==='Overview'?'Your financial reality.':tab==='Transactions'?'Where it all went.':'Time for a reality check.'}</h1><p>Honest numbers. Questionable decisions. Excellent charts.</p></div><div className="headerActions"><button className="secondary" onClick={loadDemo}><RotateCcw size={15}/> Demo data</button><button className="primary" onClick={()=>fileRef.current?.click()}><Upload size={16}/> Import CSV</button><input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={e=>importCSV(e.target.files?.[0])}/></div></header>
   {toast&&<div className="toast" onClick={()=>setToast('')}>{toast} <span>×</span></div>}
   {tab==='Overview'&&<><section className="hero"><div><div className="pill"><span/> FINANCIAL VIBE CHECK</div><h2>You're doing…<em> interestingly.</em></h2><p>Your money has been places. Let's find out where.</p><button className="heroButton" onClick={()=>setTab('Reality Check')}>Show me the damage <ArrowUpRight size={16}/></button></div><div className="scoreRing" style={{'--score':`${totals.score*3.6}deg`}}><div><b>{totals.score}</b><small>DELUSION<br/>SCORE</small></div></div><div className="heroOrb"/></section>
   <section className="stats"><Stat icon={<ArrowDownRight/>} label="Money spent" value={money(totals.expenses)} sub="Outflow in imported data" color="pink"/><Stat icon={<ArrowUpRight/>} label="Money in" value={money(totals.income)} sub="Income detected" color="green"/><Stat icon={<Wallet/>} label="Net difference" value={money(totals.net)} sub="Income minus spending" color="purple"/></section>
   <section className="grid"><div className="panel wide"><div className="panelHead"><div><h3>Spending breakdown</h3><p>Where your money decided to disappear</p></div><span className="tag">BY CATEGORY</span></div>{chartData.length?<div className="chartWrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a78bfa" stopOpacity={.35}/><stop offset="100%" stopColor="#a78bfa" stopOpacity={0}/></linearGradient></defs><XAxis dataKey="name" stroke="#777" tick={{fill:'#9696a3',fontSize:11}} axisLine={false} tickLine={false}/><YAxis stroke="#777" tick={{fill:'#9696a3',fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}`}/><Tooltip formatter={v=>money(v)} contentStyle={{background:'#202027',border:'1px solid #383842',borderRadius:12}}/><Area type="monotone" dataKey="value" stroke="#a78bfa" fill="url(#area)" strokeWidth={3}/></AreaChart></ResponsiveContainer></div>:<Empty/>}</div>
   <div className="panel"><div className="panelHead"><div><h3>Top spending</h3><p>Your greatest hits</p></div></div><div className="categoryList">{chartData.slice(0,5).map((c,i)=><div className="catRow" key={c.name}><i style={{background:colors[i%colors.length]}}/><span>{c.name}</span><b>{money(c.value)}</b></div>)}</div><div className="miniNote">Every dollar has a story. Some are embarrassing.</div></div></section>
   <section className="panel roastPanel"><div className="roastIcon"><Sparkles/></div><div className="roastBody"><div className="eyebrow">YOUR AI FINANCIAL FRIEND (UNFORTUNATELY)</div><h3>Today's reality check</h3><p>{roastText}</p></div><button className="secondary" onClick={generateRoast} disabled={loading}>{loading?'Thinking…':'Roast my spending'} <Flame size={15}/></button></section></>}
   {tab==='Transactions'&&<section className="panel"><div className="panelHead"><div><h3>Transactions</h3><p>{tx.length} imported records · CSV stays in this browser session</p></div><button className="secondary" onClick={()=>fileRef.current?.click()}><Upload size={15}/> Upload CSV</button></div><div className="tableWrap"><table><thead><tr><th>DATE</th><th>DESCRIPTION</th><th>CATEGORY</th><th>AMOUNT</th></tr></thead><tbody>{tx.map(t=><tr key={t.id}><td>{t.date}</td><td>{t.description}</td><td><span className="categoryBadge">{t.category}</span></td><td className={t.amount<0?'positive':''}>{t.amount<0?'+':'−'}{money(Math.abs(t.amount))}</td></tr>)}</tbody></table></div></section>}
   {tab==='Reality Check'&&<section className="reality"><div className="panel"><div className="eyebrow">THE NUMBER YOU DIDN'T ASK FOR</div><div className="bigScore">{totals.score}<small>/100</small></div><h2>{totals.score>75?'Financially delusional.':totals.score>45?'Optimistically spending.':'Suspiciously responsible.'}</h2><p className="muted">A playful score based on discretionary spending relative to detected income. It is not a financial health, credit or risk score.</p><button className="primary" onClick={generateRoast} disabled={loading}><Sparkles size={16}/>{loading?'Generating…':'Generate my AI roast'}</button>{roast&&<div className="roastQuote">{roast}</div>}</div><div className="panel"><div className="panelHead"><div><h3>What if you kept this up?</h3><p>Simple projection using the current imported spending rate</p></div></div><label className="fieldLabel">Monthly spending target <b>{money(goal)}</b></label><input type="range" min="100" max="3000" step="50" value={goal} onChange={e=>setGoal(+e.target.value)}/><div className="projection">{[1,6,12,60].map(m=><div key={m}><small>{m===60?'5 YEARS':`${m} MONTH${m>1?'S':''}`}</small><b>{money(goal*m)}</b></div>)}</div><p className="muted">Projection assumes the selected amount repeats every month; it does not account for inflation, returns or changing circumstances.</p></div></section>}
   <footer><ShieldAlert size={14}/> Entertainment and educational prototype. Not financial advice. No bank connection; CSV data is processed in your browser.</footer>
  </main>
 </div>
}
function Stat({icon,label,value,sub,color}){return <div className="stat"><div className={`statIcon ${color}`}>{icon}</div><div><small>{label}</small><b>{value}</b><span>{sub}</span></div></div>}
function Empty(){return <div className="empty">No spending data yet. Import a CSV or load demo data.</div>}
export default App
