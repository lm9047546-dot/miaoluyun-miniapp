const $=id=>document.getElementById(id)
let data
function field(parent,label,value,change){const p=document.createElement('p');const l=document.createElement('label');l.textContent=label+' ';const i=document.createElement('input');i.style.width='100%';i.value=value??'';i.oninput=()=>change(i.value);l.append(i);p.append(l);parent.append(p)}
function remove(parent,fn){const b=document.createElement('button');b.textContent='删除';b.onclick=()=>{fn();render()};parent.append(b)}
function render(){
 $('list').replaceChildren();$('faq').replaceChildren()
 data.products.forEach((p,index)=>{const box=document.createElement('section');box.className='contact';for(const [k,label] of Object.entries({name:'名称',category:'分类',price:'价格',unit:'单位',description:'介绍',image:'图片地址',video:'视频地址'}))field(box,label,p[k],v=>p[k]=k==='price'?Number(v):v);remove(box,()=>data.products.splice(index,1));$('list').append(box)})
 data.faq.forEach((f,index)=>{const box=document.createElement('section');box.className='contact';field(box,'问题关键词',f.question,v=>f.question=v);field(box,'回答',f.answer,v=>f.answer=v);remove(box,()=>data.faq.splice(index,1));$('faq').append(box)})
}
$('add').onclick=()=>{data.products.push({id:Date.now().toString(),name:'新产品',category:'默认',price:0,unit:'件',description:'',image:'',video:''});render()}
$('addFaq').onclick=()=>{data.faq.push({question:'',answer:''});render()}
$('save').onclick=async()=>{data.brand=$('brand').value;data.wechat=$('wechat').value;try{const r=await fetch('/api/catalog',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const d=await r.json();$('status').textContent=r.ok?'已保存':d.error}catch(e){$('status').textContent='保存失败'}}
fetch('/api/catalog').then(r=>r.json()).then(d=>{data=d;$('brand').value=d.brand;$('wechat').value=d.wechat;render()})
