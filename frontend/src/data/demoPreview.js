export const demoOrders=[
  {_id:'demo-order-1042',user:{id:'demo-customer'},email:'demo@techshop.bd',total:84200,address:'Sample delivery address, Chattogram',phone:'01XXXXXXXXX',payment:'Cash on Delivery',status:'Processing',items:[{name:'Sample gaming desktop parts',qty:1}]},
  {_id:'demo-order-1038',user:{id:'sample-customer-2'},email:'customer@example.com',total:56900,address:'Sample delivery address, Dhaka',phone:'01XXXXXXXXX',payment:'Cash on Delivery',status:'Delivered',items:[{name:'Sample laptop',qty:1}]},
  {_id:'demo-order-1045',user:{id:'sample-customer-3'},email:'shopper@example.com',total:22800,address:'Sample delivery address, Sylhet',phone:'01XXXXXXXXX',payment:'Cash on Delivery',status:'Pending',items:[{name:'Sample monitor and accessories',qty:2}]}
];

export const demoStats={
  revenue:163900,orders:3,stockUnits:142,inventoryValue:4275000,customers:3,reviews:2,feedback:2,
  lowStockProducts:[{name:'Sample accessory'}],
  categories:[{category:'Laptop',stock:24},{category:'Processor',stock:18},{category:'Monitor',stock:32}],
  topProducts:[{name:'Sample laptop',sold:4,revenue:227600},{name:'Sample processor',sold:3,revenue:89400}],
  ordersByStatus:{Processing:1,Delivered:1,Pending:1}
};

export const demoReviews=[
  {_id:'demo-review-1',name:'Demo Customer',productName:'Sample laptop',rating:5,comment:'Helpful service and a smooth demo order experience.'},
  {_id:'demo-review-2',name:'Demo Shopper',productName:'Sample monitor',rating:4,comment:'Clear product information and a simple checkout.'}
];

export const demoFeedback=[
  {_id:'demo-feedback-1',name:'Demo Customer',email:'demo@techshop.bd',type:'Product question',status:'New',message:'Could you recommend a laptop for university work?'},
  {_id:'demo-feedback-2',name:'Demo Shopper',email:'shopper@example.com',type:'Delivery',status:'Resolved',message:'Please share the delivery options for Chattogram.'}
];
