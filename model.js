(function(root){
'use strict';
const categories=['Arriendo','Gastos comunes','Luz','Agua','Gas','Internet y teléfono','Supermercado','Bencina','Transporte y TAG','Restaurantes','Café y snacks','Delivery','Mascotas','Salud','Ropa','Entretenimiento','Suscripciones','Compras varias','Educación','Seguros','Comisiones bancarias','Otros'];
const incomeCategories=['Sueldo','Bono','Ingresos extra','Otros ingresos'];
const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const monthNow=()=>localDate().slice(0,7);
const plusMonth=(m,n)=>{const [y,mo]=m.split('-').map(Number);const x=y*12+mo-1+n;return Math.floor(x/12)+'-'+String(x%12+1).padStart(2,'0')};
const validMonth=m=>typeof m==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(m);
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const money=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000000;
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
function defaults(){return {version:1,transactions:[],cards:[{id:'chile',name:'Banco de Chile',limit:0,closeDay:20,dueDay:5}],payments:[],statements:[],assets:[],recurring:[],budgets:{},categories:[...categories],antLimit:10000,antCategories:['Café y snacks','Delivery','Compras varias','Restaurantes'],incomeCategories:[...incomeCategories],salary:null}}
function firstDue(date,card){const m=date.slice(0,7),day=Number(date.slice(8,10));const [y,mo]=m.split('-').map(Number),lastDay=new Date(y,mo,0).getDate(),close=Math.min(card.closeDay,lastDay);return plusMonth(m,(day>close?1:0)+(card.dueDay<=card.closeDay?1:0))}
// La fecha de compra no cambia al corregir un ciclo de facturación.
const monthDelta=(a,b)=>{const [ay,am]=a.split('-').map(Number),[by,bm]=b.split('-').map(Number);return (by-ay)*12+bm-am};
const billingMonth=(due,card)=>plusMonth(due,card.dueDay<=card.closeDay?-1:0);
const dueFromBilling=(closing,card)=>plusMonth(closing,card.dueDay<=card.closeDay?1:0);
function allInstallments(t){if(t.type!=='expense'||t.method!=='credit')return [];const n=t.installments||1,base=Math.floor(t.amount/n),remainder=t.amount%n;return Array.from({length:n},(_,i)=>({month:t.dueMonths?.[i]||plusMonth(t.firstDue,i),originalMonth:plusMonth(t.firstDue,i),amount:base+(i<remainder?1:0),number:i+1,total:n,settledBefore:i<(t.paidBefore||0),tx:t}));}
function installmentList(t){return allInstallments(t).filter(i=>!i.settledBefore)}
function validSchedule(t){
  const n=t.installments,p=t.paidBefore??0;
  if(!Number.isInteger(p)||p<0||p>n)return false;
  if(t.dueMonths!==undefined&&(!Array.isArray(t.dueMonths)||t.dueMonths.length!==n||!t.dueMonths.every((m,i)=>validMonth(m)&&m>=t.date.slice(0,7)&&(!i||m>=t.dueMonths[i-1])&&(i>=p||m===plusMonth(t.firstDue,i)))))return false;
  return t.dueHistory===undefined||Array.isArray(t.dueHistory)&&t.dueHistory.every(h=>h&&validDate(h.date)&&Number.isInteger(h.number)&&Number.isInteger(h.through)&&h.number>p&&h.through>=h.number&&h.through<=n&&validMonth(h.from)&&validMonth(h.to));
}
function reprogram(s,id,number,newDue,scope,date=localDate()){
  const t=s.transactions.find(x=>x.id===id);
  if(!t||t.method!=='credit'||!['one','following'].includes(scope)||!validMonth(newDue)||!validDate(date))throw Error('Selecciona una cuota y un mes válidos.');
  const rows=allInstallments(t),i=number-1;
  if(!Number.isInteger(number)||!rows[i]||rows[i].settledBefore)throw Error('No se puede mover una cuota anterior ya pagada.');
  const old=rows[i].month,delta=monthDelta(old,newDue);
  if(!delta)throw Error('Selecciona un mes distinto al actual.');
  const end=scope==='following'?rows.length-1:i,months=rows.map(r=>r.month);
  for(let j=i;j<=end;j++){
    if(s.payments.some(p=>p.cardId===t.cardId&&p.month===months[j]))throw Error('Hay un pago registrado en un ciclo de origen. Revisa los pagos antes de mover estas cuotas.');
    months[j]=plusMonth(months[j],delta);
  }
  const next={...t,dueMonths:months,dueHistory:[...(t.dueHistory||[]),{date,number,through:end+1,from:old,to:newDue}]};
  if(!validSchedule(next))throw Error('El cambio no puede alterar el orden de las cuotas ni quedar antes de la compra. Prueba mover esta y las siguientes.');
  return next;
}
const sum=(list,selector=x=>x)=>list.reduce((n,x)=>n+selector(x),0);
function installments(s,cardId,month){return s.transactions.filter(t=>t.cardId===cardId).flatMap(installmentList).filter(i=>!month||i.month===month)}
function bill(s,cardId,month){const rows=installments(s,cardId,month);const expected=sum(rows,i=>i.amount);const statement=s.statements.find(x=>x.cardId===cardId&&x.month===month);const amount=statement?statement.amount:expected;const paid=sum(s.payments.filter(p=>p.cardId===cardId&&p.month===month),p=>p.amount);return {rows,expected,statement,amount,paid,pending:Math.max(0,amount-paid)}}
function billMonths(s,cardId){return [...new Set([...installments(s,cardId).map(i=>i.month),...s.payments.filter(p=>p.cardId===cardId).map(p=>p.month),...s.statements.filter(p=>p.cardId===cardId).map(p=>p.month)])].sort()}
function debt(s,cardId){return sum(billMonths(s,cardId),m=>bill(s,cardId,m).pending)}
function ant(s,t){return t.type==='expense'&&(typeof t.ant==='boolean'?t.ant:t.amount<=s.antLimit&&s.antCategories.includes(t.category))}
function recurringStatus(s,month){return s.recurring.filter(r=>month>=r.startMonth&&(!r.endMonth||month<=r.endMonth)).map(r=>({...r,registered:s.transactions.some(t=>t.type==='expense'&&t.recurringId===r.id&&t.date.slice(0,7)===month)}))}
function incomeMonth(t){return t.budgetMonth||t.date.slice(0,7)}
function lastBusinessDay(month,holidays=[]){if(!validMonth(month))throw Error('Mes inválido');const [y,m]=month.split('-').map(Number);const d=new Date(Date.UTC(y,m,0));while(d.getUTCDay()===0||d.getUTCDay()===6||holidays.includes(d.toISOString().slice(0,10)))d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)}
function salaryStatus(s,month){const r=s.salary;if(!r||month<r.startMonth)return null;const date=lastBusinessDay(plusMonth(month,-1),r.holidays||[]);const registered=s.transactions.filter(t=>t.type==='income'&&t.category==='Sueldo'&&incomeMonth(t)===month);return {date,amount:r.amount,registered:registered.length>0,received:sum(registered,t=>t.amount)}}
function monthly(s,month){const tx=s.transactions.filter(t=>t.date.slice(0,7)===month);const cashIncome=sum(tx.filter(t=>t.type==='income'),t=>t.amount);const income=sum(s.transactions.filter(t=>t.type==='income'&&incomeMonth(t)===month),t=>t.amount);const salary=salaryStatus(s,month);const expectedSalary=salary&&!salary.registered&&month>=monthNow()?salary.amount:0;const expenses=tx.filter(t=>t.type==='expense');const spent=sum(expenses,t=>t.amount);const direct=sum(expenses.filter(t=>t.method!=='credit'),t=>t.amount);const cardSpend=spent-direct;const cardDue=sum(s.cards,c=>bill(s,c.id,month).amount);const cardPending=sum(s.cards,c=>bill(s,c.id,month).pending);const pastDue=sum(s.cards,c=>sum(billMonths(s,c.id).filter(m=>m<month),m=>bill(s,c.id,m).pending));const paid=sum(s.payments.filter(p=>p.date.slice(0,7)===month),p=>p.amount);const pendingFixed=sum(recurringStatus(s,month).filter(r=>!r.registered),r=>r.amount);const antExpenses=expenses.filter(t=>ant(s,t));const byCat=Object.create(null);for(const t of expenses)byCat[t.category]=(byCat[t.category]||0)+t.amount;return {tx,income,cashIncome,expectedSalary,salary,expenses,spent,direct,cardSpend,cardDue,cardPending,pastDue,paid,pendingFixed,antExpenses,antTotal:sum(antExpenses,t=>t.amount),netCash:cashIncome-direct-paid,projected:income+expectedSalary-direct-cardDue-pendingFixed,byCat}}
function validate(s){const list=v=>Array.isArray(v);const str=x=>typeof x==='string'&&x.trim().length>0&&x.length<=300;const cat=x=>str(x)&&!['__proto__','constructor','prototype'].includes(x);const unique=arr=>new Set(arr.map(x=>x.id)).size===arr.length;const req=(v,m)=>{if(!v)throw Error(m)};req(s&&s.version===1,'Formato de respaldo no compatible');for(const k of ['transactions','cards','payments','statements','assets','recurring','categories','antCategories','incomeCategories']) req(list(s[k]),'Falta '+k);for(const k of ['transactions','cards','payments','statements','assets','recurring'])req(s[k].every(x=>x&&str(x.id))&&unique(s[k]),'IDs inválidos: '+k);
for(const k of ['categories','antCategories','incomeCategories'])req(s[k].every(cat),'Categorías inválidas');req(money(s.antLimit)&&s.budgets&&typeof s.budgets==='object'&&!Array.isArray(s.budgets)&&Object.values(s.budgets).every(money),'Ajustes inválidos');
const cardId=x=>s.cards.some(c=>c.id===x);
req(s.cards.every(c=>str(c.name)&&money(c.limit)&&Number.isInteger(c.closeDay)&&c.closeDay>=1&&c.closeDay<=31&&Number.isInteger(c.dueDay)&&c.dueDay>=1&&c.dueDay<=31),'Tarjeta inválida');
req(s.transactions.every(t=>validDate(t.date)&&str(t.description)&&cat(t.category)&&money(t.amount)&&t.amount>0&&['income','expense'].includes(t.type)&&['debit','cash','transfer','credit'].includes(t.method)&&(t.type==='income'?t.method!=='credit'&&(!t.budgetMonth||validMonth(t.budgetMonth)):!t.budgetMonth)&&(t.method!=='credit'||(cardId(t.cardId)&&Number.isInteger(t.installments)&&t.installments>=1&&t.installments<=60&&t.amount>=t.installments&&validMonth(t.firstDue)&&t.firstDue>=t.date.slice(0,7)&&validSchedule(t)))),'Movimiento inválido');
req(s.payments.every(p=>validDate(p.date)&&validMonth(p.month)&&money(p.amount)&&p.amount>0&&cardId(p.cardId)),'Pago inválido');
req(s.statements.every(p=>validMonth(p.month)&&money(p.amount)&&cardId(p.cardId))&&new Set(s.statements.map(x=>x.cardId+'|'+x.month)).size===s.statements.length,'Facturación inválida');
req(s.assets.every(a=>str(a.name)&&['asset','liability'].includes(a.type)&&money(a.amount)&&validDate(a.date)),'Patrimonio inválido');
req(s.recurring.every(r=>str(r.name)&&cat(r.category)&&money(r.amount)&&r.amount>0&&Number.isInteger(r.day)&&r.day>=1&&r.day<=31&&validMonth(r.startMonth)&&(!r.endMonth||(validMonth(r.endMonth)&&r.endMonth>=r.startMonth))),'Gasto fijo inválido');if(s.salary!==undefined&&s.salary!==null)req(s.salary&&money(s.salary.amount)&&s.salary.amount>0&&validMonth(s.salary.startMonth)&&Array.isArray(s.salary.holidays)&&s.salary.holidays.every(validDate)&&s.salary.holidays.length<=500,'Configuración de sueldo inválida');return s}
const api={defaults,localDate,monthNow,plusMonth,validMonth,validDate,money,id,sum,firstDue,billingMonth,dueFromBilling,allInstallments,installmentList,reprogram,installments,bill,billMonths,debt,ant,recurringStatus,incomeMonth,lastBusinessDay,salaryStatus,monthly,validate};if(typeof module!=='undefined')module.exports=api;else root.Finance=api;
})(globalThis);
