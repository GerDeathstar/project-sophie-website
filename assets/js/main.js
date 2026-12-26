const nav=document.querySelector('nav'), toggle=document.querySelector('button');
function menu(open){toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)}
toggle.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);toggle.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))menu(false)});
matchMedia('(max-width:800px)').addEventListener('change',()=>menu(false));
const guide=document.querySelector('#pz');
document.querySelector('[href="#pz"]').onclick=()=>guide.open=true;
if(location.hash==='#pz')guide.open=true;
const links=[...nav.querySelectorAll('a[href^="#"]')];
function active(){
 let index=links.findLastIndex(a=>document.querySelector(a.hash).getBoundingClientRect().top<=100);
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)index=location.hash==='#setup'||location.hash==='#pz'?2:3;
 links.forEach((a,i)=>i===index?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('hashchange',active);addEventListener('scroll',active,{passive:true});addEventListener('resize',active);active();
document.querySelector('#year').textContent=new Date().getFullYear();
