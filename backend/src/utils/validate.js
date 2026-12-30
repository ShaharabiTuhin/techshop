// Small server-side validation helpers. Every value coming from req.body /
// req.query is untrusted: check the type first (this also blocks NoSQL
// operator objects such as {"$gt":""} being passed into Mongoose queries).
export const isStr=(v,min=1,max=10000)=>typeof v==='string'&&v.trim().length>=min&&v.trim().length<=max;
export const cleanStr=(v,max=10000)=>typeof v==='string'?v.trim().slice(0,max):'';
export const cleanEmail=(v)=>typeof v==='string'?v.trim().toLowerCase():'';
export const isEmail=(v)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)&&v.length<=254;
export const isIntIn=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
export const isNumIn=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
