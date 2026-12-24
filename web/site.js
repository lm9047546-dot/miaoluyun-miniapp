const $=id=>document.getElementById(id)
let catalog,filter='全部'
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function draw(){
 $('brand').textContent=catalog.brand;$('wechat').textContent=catalog.wechat||'微信号待配置'
 $('filters').replaceChildren();$('products').replaceChildren()
 for(const c of ['全部',...new Set(catalog.products.map(p=>p.category).filter(Boolean))]){
 const b=el('button',c===filter?'on':'',c);b.onclick=()=>{filter=c;draw()};$('filters').append(b)
 }
 for(const p of catalog.products.filter(p=>filter==='全部'||p.category===filter)){
 const card=el('article','card')
 if(p.image){const img=el('img');img.src=p.image;img.alt=p.name;card.append(img)}else card.append(el('div','placeholder','产品图片待补充'))
 card.append(el('h3','',p.name),el('p','',p.description),el('div','price','¥'+p.price+' / '+p.unit))
 const b=el('button','','查看详情与视频');b.onclick=()=>detail(p);card.append(b);$('products').append(card)
 }
}
function detail(p){const box=$('detailBody');box.replaceChildren(el('h2','',p.name),el('p','',p.description),el('div','price','¥'+p.price+' / '+p.unit))
 if(p.image){const img=el('img','detailImg');img.src=p.image;box.append(img)}
 if(p.video){const v=el('video');v.controls=true;v.src=p.video;box.append(v)}else box.append(el('p','','产品视频待补充'))
 $('detail').showModal()
}
$('closeDetail').onclick=()=>{$('detail').close();$('detailBody').replaceChildren()}
$('copy').onclick=async()=>{if(!catalog.wechat)return alert('请先在后台填写微信号');try{await navigator.clipboard.writeText(catalog.wechat);alert('微信号已复制')}catch(e){alert(catalog.wechat)}}
$('openChat').onclick=()=>$('chat').hidden=false
$('closeChat').onclick=()=>$('chat').hidden=true
$('chatForm').onsubmit=async e=>{e.preventDefault();const message=$('question').value.trim();if(!message)return;$('question').value='';$('messages').append(el('p','','您：'+message));try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});const d=await r.json();$('messages').append(el('p','','客服：'+(d.answer||d.error)))}catch(e){$('messages').append(el('p','','暂时无法连接客服'))}$('messages').scrollTop=$('messages').scrollHeight}
fetch('/api/catalog').then(r=>r.json()).then(d=>{catalog=d;draw()}).catch(()=>alert('加载失败'));
