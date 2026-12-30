import {beforeAll,afterAll,it,expect} from 'vitest';
import request from 'supertest';
let app:typeof import('./app').app,db:typeof import('./app').db;
beforeAll(async()=>{
  if(!/^cloudkitchen_test(?:_[a-z0-9]+)?$/.test((process.env.DATABASE_URL||'').split('/').at(-1)||''))throw Error('Use isolated test database');
  process.env.NODE_ENV='production';process.env.PUBLIC_REVIEW='false';process.env.ENABLE_LIVE='true';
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
  const response=await q.get('/api/auth/google/start');expect(response.status).toBe(302);
  const location=new URL(response.headers.location);expect(location.origin).toBe('https://accounts.google.com');expect(location.searchParams.get('scope')).toBe('openid email profile');
  const cookies=(response.headers['set-cookie'] as unknown as string[]).join(';');expect(cookies).toContain('HttpOnly');expect(cookies).toContain('Secure');expect(cookies).toContain('SameSite=Lax');
  expect(response.headers['strict-transport-security']).toBeTruthy();
});
