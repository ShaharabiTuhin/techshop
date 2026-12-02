import {seedProducts} from '../data/products.js';
// In-memory fallback so the demo runs instantly without a local MongoDB.
// When MongoDB is connected, controllers use Mongoose models instead.
export const mem={
  products:seedProducts.map((p,i)=>({_id:String(i+1),id:String(i+1),...p})),
  users:[],
  orders:[],
  reviews:[
    {_id:'review-1',name:'Rafiq Hasan',email:'rafiq@example.com',productName:'MacBook Air M2',rating:5,comment:'Excellent build quality and very fast delivery.',createdAt:new Date(Date.now()-86400000)},
    {_id:'review-2',name:'Nusrat Jahan',email:'nusrat@example.com',productName:'TP-Link Archer AX73',rating:4,comment:'Strong WiFi coverage and easy setup.',createdAt:new Date(Date.now()-172800000)}
  ],
  feedback:[
    {_id:'feedback-1',name:'Mahmudul Islam',email:'mahmud@example.com',type:'Service',message:'Please add more CCTV package options for small offices.',status:'New',createdAt:new Date(Date.now()-43200000)}
  ]
};
