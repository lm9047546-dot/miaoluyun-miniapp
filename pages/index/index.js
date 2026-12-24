const seed = require('../../data/seed')
const API = require('../../data/config').api
Page({
 data: {catalog:seed, categories:['全部'], active:0, visible:[], current:null, chatting:false, messages:[{role:'客服',text:'您好，可以咨询产品价格和视频演示。'}], question:''},
 onLoad(){this.applyCatalog(seed);wx.request({url:API+'/api/catalog',success:r=>{if(r.statusCode===200)this.applyCatalog(r.data)}})},
 applyCatalog(catalog){const categories=['全部',...Array.from(new Set(catalog.products.map(p=>p.category).filter(Boolean)))];this.setData({catalog,categories,active:0,visible:catalog.products})},
 selectCategory(e){const active=Number(e.currentTarget.dataset.index);this.setData({active,visible:this.data.catalog.products.filter(p=>active===0||p.category===this.data.categories[active])})},
 openProduct(e){const current=this.data.catalog.products.find(p=>p.id===e.currentTarget.dataset.id);this.setData({current,chatting:false})},
 home(){this.setData({current:null,chatting:false})},
 openChat(){this.setData({chatting:true,current:null})},
 input(e){this.setData({question:e.detail.value})},
 send(){const q=this.data.question.trim();if(!q)return;this.setData({question:'',messages:this.data.messages.concat({role:'您',text:q})});
 wx.request({url:API+'/api/chat',method:'POST',data:{message:q},success:r=>this.answer(r.data.answer||'暂时无法回答，请联系商家。'),fail:()=>this.answer('暂时无法连接客服，请稍后重试。')})},
 answer(text){this.setData({messages:this.data.messages.concat({role:'客服',text})})},
 contact(){const wechat=this.data.catalog.wechat;if(!wechat)return wx.showModal({title:'微信咨询',content:'商家微信号待配置。',showCancel:false});wx.setClipboardData({data:wechat})}
})