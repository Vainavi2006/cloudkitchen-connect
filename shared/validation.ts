import {z} from 'zod';
export const email=z.string().trim().email().max(254).transform(v=>v.toLowerCase());
export const password=z.string().min(12).max(128);
export const registration=z.object({email,password,name:z.string().trim().min(2).max(100),role:z.enum(['CUSTOMER','KITCHEN_OWNER'])}).strict();
export const text=(min=1,max=500)=>z.string().trim().min(min).max(max);
export const id=z.string().min(1).max(80);
export const money=z.number().int().min(0).max(100000000);
export const kitchen=z.object({name:text(2,120),description:text(10,2000),city:text(2,100),cuisine:text(2,100),capacity:z.number().int().min(1).max(5000),minimumOrder:money,pricePerPerson:money,serviceRadiusKm:z.number().int().min(1).max(100),hours:text(2,150),vegetarian:z.boolean(),womenOwned:z.boolean()}).strict();
export const item=z.object({name:text(2,100),description:text(2,1000),category:text(2,80),price:money.refine(v=>v>0),available:z.boolean(),vegetarian:z.boolean()}).strict();
export const event=z.object({eventType:text(2,100),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d=>!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&d>=new Date().toISOString().slice(0,10)),city:text(2,100),venue:text(3,300),guests:z.number().int().min(10).max(5000),budgetPerPerson:money.refine(v=>v>0),cuisine:text(2,100),vegetarian:z.boolean(),instructions:z.string().max(1000)}).strict();
export function calculate(amounts:{price:number;quantity:number}[]){const total=amounts.reduce((s,i)=>s+money.parse(i.price)*z.number().int().min(1).max(100).parse(i.quantity),0);if(!Number.isSafeInteger(total)||total>100000000)throw new Error('Order total exceeds limit');const commission=Math.round(total*.1);return {total,commission,net:total-commission};}

