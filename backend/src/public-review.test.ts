import {beforeAll,afterAll,it,expect} from 'vitest';
import request from 'supertest';
let app:typeof import('./app').app,db:typeof import('./app').db;
beforeAll(async()=>{
  if(!/^cloudkitchen_test(?:_[a-z0-9]+)?$/.test((process.env.DATABASE_URL||'').split('/').at(-1)||''))throw Error('Use isolated test database');
  process.env.PUBLIC_PREVIEW_PASSWORD_AUTH='false';process.env.NODE_ENV='production';process.env.PUBLIC_REVIEW='false';process.env.ENABLE_LIVE='true';
  process.env.GOOGLE_CLIENT_ID='synthetic.apps.googleusercontent.com';process.env.GOOGLE_CLIENT_SECRET='synthetic-not-secret';process.env.GOOGLE_REDIRECT_URI='https://review.example.test/api/auth/google/callback';
  ({app,db}=await import('./app'));await db.$connect();
});
afterAll(async()=>{await db?.$disconnect()});
it('fails closed for commerce even if a production flag is present',async()=>{
  const q=request(app);
  expect((await q.get('/api/health')).body.publicReview).toBe(true);
  for(const [method,path] of [['post','/api/orders'],['post','/api/auth/register'],['post','/api/payments/webhook'],['post','/api/owner/kitchens/fake/verification'],['get','/api/admin/overview'],['get','/api/addresses'],['put','/api/cart']] as const){
    const r=await q[method](path).set('Origin','http://localhost:5178');expect(r.status).toBe(403);
  }
  const health=await q.get('/api/health');expect(health.body.googleConfigured).toBe(false);
  for(const [method,path] of [['get','/api/auth/google/start'],['get','/api/auth/google/callback'],['post','/api/auth/login'],['post','/api/auth/recover']] as const){
    const response=await q[method](path);expect(response.status).toBe(403);expect(response.headers.location).toBeUndefined();
  }
  const anon=await q.get('/api/auth/me').set('Cookie','ck_session=untrusted');expect(anon.body.user).toBeNull();
  expect((await q.get('/api/kitchens')).status).toBe(200);
  expect(anon.headers['strict-transport-security']).toBeTruthy();
});
