import {beforeAll,afterAll,describe,it,expect,vi} from 'vitest';
import request from 'supertest';
import {app,db} from './app';
const origin='http://localhost:5178';
const password='Synthetic-only-password-2026';
beforeAll(async()=>{if(!/^cloudkitchen_test(?:_[a-z0-9]+)?$/.test((process.env.DATABASE_URL||'').split('/').at(-1)||''))throw Error('Use isolated synthetic test database');await db.$connect()});
afterAll(async()=>{await db.$disconnect()});
describe('Defensive security regression checks',()=>{
  it('requires authentication, uses private response caching and restrictive headers',async()=>{
    const result=await request(app).get('/api/auth/me');
    expect(result.status).toBe(200);expect(result.body.user).toBeNull();expect(result.headers['cache-control']).toBe('no-store');
    expect(result.headers['content-security-policy']).toContain("script-src 'self'");
    expect(result.headers['x-content-type-options']).toBe('nosniff');
    expect(result.headers['access-control-allow-origin']).toBeUndefined();
    expect((await request(app).get('/api/admin/overview')).status).toBe(401);
  });
  it('refuses oversized, malformed and untrusted requests without internal errors',async()=>{
    const malformed=await request(app).post('/api/auth/login').set('Origin',origin).set('Content-Type','application/json').send('{"email":');
    expect(malformed.status).toBe(400);expect(malformed.body.error).toBe('Invalid request body');
    const oversized=await request(app).post('/api/auth/login').set('Origin',origin).send({email:'test@example.test',password:'x'.repeat(70000)});
    expect(oversized.status).toBe(413);expect(oversized.body.error).toBe('Request exceeds size limit');
    expect((await request(app).post('/api/auth/logout').set('Origin','https://evil.example')).status).toBe(403);
  });
  it('rotates a prior session on password login; old cookie loses access',async()=>{
    const email='rotation-fixture@example.test';
    const registered=await request(app).post('/api/auth/register').set('Origin',origin).send({email,password,name:'Synthetic Rotation',role:'CUSTOMER'});
    expect(registered.status).toBe(201);
    const oldCookie=(registered.headers['set-cookie'] as unknown as string[])[0].split(';')[0];
    const result=await request(app).post('/api/auth/login').set('Origin',origin).set('Cookie',oldCookie).send({email,password});
    expect(result.status).toBe(200);
    const newCookie=(result.headers['set-cookie'] as unknown as string[])[0].split(';')[0];
    expect(newCookie).not.toBe(oldCookie);
    expect((await request(app).get('/api/auth/me').set('Cookie',oldCookie)).body.user).toBeNull();
    expect((await request(app).get('/api/auth/me').set('Cookie',newCookie)).body.user.email).toBe(email);
    expect((await request(app).post('/api/auth/logout').set('Origin',origin).set('Cookie',newCookie)).status).toBe(200);
    expect((await request(app).get('/api/auth/me').set('Cookie',newCookie)).body.user).toBeNull();
  });
  it('blocks unconfigured payment even when a dummy webhook secret exists',async()=>{
    const previous=process.env.RAZORPAY_WEBHOOK_SECRET;process.env.RAZORPAY_WEBHOOK_SECRET='synthetic-test-only';
    try{const r=await request(app).post('/api/payments/webhook').set('Content-Type','application/json').send({event:'payment.captured'});expect(r.status).toBe(503)}
    finally{if(previous===undefined)delete process.env.RAZORPAY_WEBHOOK_SECRET;else process.env.RAZORPAY_WEBHOOK_SECRET=previous}
  });
  it('only creates one sandbox payment with concurrent requests and reuses the confirmed record',async()=>{
    const owner=request.agent(app),buyer=request.agent(app);
    const register=(agent:ReturnType<typeof request.agent>,email:string,role:string)=>agent.post('/api/auth/register').set('Origin',origin).send({email,password,name:'Synthetic Payment',role});
    expect((await register(owner,'payment-owner@example.test','KITCHEN_OWNER')).status).toBe(201);
    const buyerResponse=await register(buyer,'payment-buyer@example.test','CUSTOMER');expect(buyerResponse.status).toBe(201);
    const kitchen=await owner.post('/api/owner/kitchens').set('Origin',origin).send({name:'Synthetic payment kitchen',description:'Synthetic fixture only',city:'Test City',cuisine:'Test',capacity:20,minimumOrder:0,pricePerPerson:1000,serviceRadiusKm:2,hours:'9-5',vegetarian:true,womenOwned:false});
    expect(kitchen.status).toBe(201);
    const o=await db.order.create({data:{userId:buyerResponse.body.user.id,kitchenId:kitchen.body.id,address:'Fixture',paymentMethod:'ONLINE',total:1000,commission:100,net:900}});
    const saved={flag:process.env.ENABLE_SANDBOX_PAYMENT,key:process.env.RAZORPAY_KEY_ID,secret:process.env.RAZORPAY_KEY_SECRET};
    process.env.ENABLE_SANDBOX_PAYMENT='true';process.env.RAZORPAY_KEY_ID='rzp_test_synthetic';process.env.RAZORPAY_KEY_SECRET='synthetic-test';
    const stub=vi.fn(async()=>new Response(JSON.stringify({id:'order_synthetic123',amount:1000,currency:'INR'}),{status:200}));
    vi.stubGlobal('fetch',stub);
    try{
      const send=()=>buyer.post('/api/payments/'+o.id+'/create').set('Origin',origin);
      const [a,b]=await Promise.all([send(),send()]);expect([200,409]).toContain(a.status);expect([200,409]).toContain(b.status);expect([a.status,b.status]).toContain(200);expect(stub).toHaveBeenCalledTimes(1);
      const again=await send();expect(again.status).toBe(200);expect(stub).toHaveBeenCalledTimes(1);
      expect(await db.payment.count({where:{orderId:o.id}})).toBe(1);
    }finally{vi.unstubAllGlobals();for(const [name,value] of [['ENABLE_SANDBOX_PAYMENT',saved.flag],['RAZORPAY_KEY_ID',saved.key],['RAZORPAY_KEY_SECRET',saved.secret]] as const){if(value===undefined)delete process.env[name];else process.env[name]=value}}
  });
  it('rate limits repeated attempts against one account',async()=>{
    for(let i=0;i<8;i++){const r=await request(app).post('/api/auth/login').set('Origin',origin).send({email:'rate-limit-fixture@example.test',password:'incorrect'});expect(r.status).toBe(401)}
    const r=await request(app).post('/api/auth/login').set('Origin',origin).send({email:'rate-limit-fixture@example.test',password:'incorrect'});expect(r.status).toBe(429);
  });
  it('rejects mass assignment and invalid cookies',async()=>{
    const r=await request(app).post('/api/auth/register').set('Origin',origin).send({email:'extra-field@example.test',password,name:'Synthetic',role:'CUSTOMER',verifiedAt:'2026-01-01'});
    expect(r.status).toBe(400);
    expect((await request(app).get('/api/auth/me').set('Cookie','ck_session=invalid')).body.user).toBeNull();
  });
});
