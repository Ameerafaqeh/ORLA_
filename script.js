const menu=document.querySelector('.menu'),nav=document.querySelector('.nav nav');menu.addEventListener('click',()=>nav.classList.toggle('open'));document.querySelectorAll('.nav nav a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));document.getElementById('year').textContent=new Date().getFullYear();const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('show')}),{threshold:.12});document.querySelectorAll('.card,.repair-panel,.privacy,.steps li').forEach(el=>{el.style.opacity='0';el.style.transform='translateY(20px)';el.style.transition='opacity .65s ease, transform .65s ease';observer.observe(el)});document.head.insertAdjacentHTML('beforeend','<style>.show{opacity:1!important;transform:translateY(0)!important}</style>');


const search=document.getElementById('service-search');
const count=document.getElementById('service-count');
const initialCount=count.textContent;
const groups=[...document.querySelectorAll('.service-group')];
const chips=[...document.querySelectorAll('.platforms button')];
const hint=document.getElementById('platform-hint'),empty=document.getElementById('empty');
const order=document.getElementById('order'),orderText=document.getElementById('order-text');
const icons=['🔑','📲','🛡️','⛔','🗑️','🔒','✉️','💼','👤','📋','🎬','🪪','🚧','💬','✨'];
let platform='';

// توحيد الحروف العربية حتى يلاقي البحث "انستغرام/إنستغرام" و"حماية/حمايه"
const fold=c=>/[\u064B-\u0652\u0640]/.test(c)?'':c.replace(/[أإآ]/,'ا').replace('ة','ه').replace('ى','ي').toLowerCase();
const norm=t=>[...t].map(fold).join('');

function mark(el,text,term){
 el.textContent='';
 let plain='';const map=[];
 [...text].forEach((c,i,all)=>{const f=fold(c);if(f){plain+=f;map.push(all.slice(0,i).join('').length)}});
 const at=term?plain.indexOf(term):-1;
 if(at<0){el.textContent=text;return}
 const from=map[at],to=map[at+term.length]??text.length;
 const m=document.createElement('mark');m.textContent=text.slice(from,to);
 el.append(text.slice(0,from),m,text.slice(to));
}

const items=[];
groups.forEach((group,g)=>{
 const icon=document.createElement('span');icon.className='group-icon';icon.textContent=icons[g]||'•';
 group.querySelector('summary').prepend(icon);
 group.querySelectorAll('.digital-service').forEach(row=>{
  const label=row.querySelector('span'),price=row.querySelector('b'),name=label.textContent;
  if(!/\d/.test(price.textContent))price.classList.add('later');
  const btn=document.createElement('button');btn.type='button';btn.className='ask';btn.textContent='اطلبي';
  btn.setAttribute('aria-label','اطلبي: '+name);
  btn.onclick=()=>{
   const p=chips.find(c=>c.dataset.p===platform);
   orderText.value=`مرحبا ORLA، بدي خدمة: ${name}${platform?` (المنصة: ${p.textContent})`:''}`;
   order.showModal();
  };
  row.append(btn);
  items.push({group,row,label,name});
 });
});

function filter(){
 const term=norm(search.value.trim());
 let total=0;
 items.forEach(it=>{
  const groupName=it.group.querySelector('.group-name').textContent;
  const ok=(!term||norm(it.name+' '+groupName).includes(term))&&(!platform||norm(it.name).includes(platform));
  it.row.hidden=!ok;mark(it.label,it.name,term);
  if(ok)total++;
 });
 const active=Boolean(term||platform);
 let visible=0;
 groups.forEach(g=>{
  const has=Boolean(g.querySelector('.digital-service:not([hidden])'));
  g.classList.toggle('hidden',!has);g.open=active&&has;
  const badge=g.querySelector('.group-count');
  badge.dataset.all??=badge.textContent;
  const n=g.querySelectorAll('.digital-service:not([hidden])').length;
  badge.textContent=active?`${n} نتيجة`:badge.dataset.all;
  if(has)visible++;
 });
 count.textContent=active?`النتائج: ${total} · الأقسام: ${visible}`:initialCount;
 hint.hidden=!platform;empty.hidden=total>0;
}
search.addEventListener('input',filter);
chips.forEach(c=>c.onclick=()=>{
 platform=c.dataset.p;
 chips.forEach(x=>x.setAttribute('aria-pressed',x===c));
 filter();
});
document.getElementById('order-go').addEventListener('click',()=>{
 orderText.select();
 if(navigator.clipboard)navigator.clipboard.writeText(orderText.value).catch(()=>document.execCommand('copy'));
 else document.execCommand('copy');
});
const float=document.querySelector('.float');
const covered=new Set();
const floatWatch=new IntersectionObserver(es=>{
 es.forEach(e=>e.isIntersecting?covered.add(e.target):covered.delete(e.target));
 float.classList.toggle('off',covered.size>0);
},{rootMargin:'0px 0px -85% 0px'});
['digital-services','contact'].forEach(id=>floatWatch.observe(document.getElementById(id)));
