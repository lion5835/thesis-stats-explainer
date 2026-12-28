
(function(){
 const root=document.documentElement;
 function storeGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
 function storeSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
 let size=parseInt(storeGet('stats-font')||'0',10);
 function applySize(){root.style.fontSize=size?size+'px':'';}
 applySize();
 document.querySelectorAll('[data-font]').forEach(b=>b.addEventListener('click',()=>{
   const action=b.dataset.font;
   let current=parseFloat(getComputedStyle(root).fontSize);
   if(action==='reset'){size=0}else{size=Math.max(18,Math.min(32,current+(action==='up'?2:-2)))}
   storeSet('stats-font',String(size));applySize();
 }));
 const norm=s=>(s||'').normalize('NFKC').toLowerCase().replace(/[–—－]/g,'-').replace(/\s+/g,' ').trim();
 document.querySelectorAll('[data-filter-area]').forEach(area=>{
   const box=area.querySelector('.filters');
   const q=box.querySelector('input[type=search]');
   const cat=box.querySelector('[data-cat]');
   const status=box.querySelector('[data-status]');
   const items=[...area.querySelectorAll('[data-item]')];
   const count=box.querySelector('.count');
   const empty=area.querySelector('.empty');
   function run(){
     const words=norm(q.value).split(' ').filter(Boolean);
     let n=0;
     items.forEach(it=>{
       const text=norm(it.textContent+' '+(it.dataset.search||''));
       const ok=words.every(w=>text.includes(w)) && (!cat||!cat.value||it.dataset.category===cat.value) && (!status||!status.value||it.dataset.state===status.value);
       it.hidden=!ok;if(ok)n++;
     });
     area.querySelectorAll('[data-group]').forEach(g=>{g.hidden=![...g.querySelectorAll('[data-item]')].some(i=>!i.hidden)});
     count.textContent='目前顯示 '+n+' ／ '+items.length+' 筆';
     if(empty)empty.hidden=n!==0;
   }
   const params=new URLSearchParams(location.search);
   if(params.has('q'))q.value=params.get('q');
   if(cat&&params.has('cat'))cat.value=params.get('cat');
   if(status&&params.has('status'))status.value=params.get('status');
   [q,cat,status].filter(Boolean).forEach(el=>{el.addEventListener('input',run);el.addEventListener('change',run)});
   box.querySelector('[data-clear]').addEventListener('click',()=>{q.value='';if(cat)cat.value='';if(status)status.value='';run();q.focus()});
   run();
   window.addEventListener('hashchange',()=>{
     const id=decodeURIComponent(location.hash.slice(1));
     const target=document.getElementById(id);
     if(target&&target.hidden){q.value='';if(cat)cat.value='';if(status)status.value='';run();target.scrollIntoView();}
   });
 });
 const home=document.getElementById('home-search');
 if(home){
   const out=document.getElementById('home-results');
   home.addEventListener('input',()=>{
     const words=norm(home.value).split(' ').filter(Boolean);
     out.replaceChildren();
     if(!words.length)return;
     const found=(window.SEARCH_DATA||[]).filter(m=>words.every(w=>norm(m.text).includes(w)));
     const p=document.createElement('p');p.textContent='找到 '+found.length+' 項方法';out.appendChild(p);
     const ul=document.createElement('ul');ul.className='methodlist';
     found.forEach(m=>{const li=document.createElement('li');const a=document.createElement('a');a.href=m.url;a.textContent=m.id+'. '+m.name;li.appendChild(a);ul.appendChild(li)});
     out.appendChild(ul);
   });
 }
 document.querySelectorAll('.player').forEach(p=>{
   const video=p.querySelector('video');
   const cap=p.querySelector('.caption');
   const toggle=p.querySelector('[data-sub]');
   const cues=(window.SUBTITLES||{})[p.dataset.video]||[];
   let enabled=storeGet('stats-sub')!=='off';
   function update(){
     const t=video.currentTime;
     const c=cues.find(c=>t>=c[0]&&t<c[1]);
     cap.textContent=c?c[2]:(video.ended?'影片結束':'字幕會隨影片播放顯示');
     cap.hidden=!enabled;
     toggle.textContent=enabled?'關閉字幕':'開啟字幕';
     toggle.setAttribute('aria-pressed',String(enabled));
   }
   toggle.addEventListener('click',()=>{enabled=!enabled;storeSet('stats-sub',enabled?'on':'off');document.querySelectorAll('.player').forEach(x=>x.dispatchEvent(new Event('subchange')));});
   p.addEventListener('subchange',()=>{enabled=storeGet('stats-sub')!=='off';update()});
   ['timeupdate','seeked','loadedmetadata','ended','play','pause'].forEach(ev=>video.addEventListener(ev,update));
   video.addEventListener('play',()=>{document.querySelectorAll('video').forEach(v=>{if(v!==video&&!v.paused)v.pause()})});
   update();
 });
})();

document.querySelectorAll('[data-play]').forEach(a=>a.addEventListener('click',ev=>{
 const box=document.getElementById(a.dataset.play);
 const v=box&&box.querySelector('video');
 if(v){ev.preventDefault();box.scrollIntoView({block:'center'});v.play().catch(()=>{});}
}));
document.querySelectorAll('.analogy-player video').forEach(v=>v.addEventListener('play',()=>{
 document.querySelectorAll('video').forEach(other=>{if(other!==v&&!other.paused)other.pause()});
}));
