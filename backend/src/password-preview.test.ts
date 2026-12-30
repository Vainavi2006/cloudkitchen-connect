import {beforeAll,afterAll,it,expect} from 'vitest';
import request from 'supertest';
import argon2 from 'argon2';
let app:typeof import('./app').app,db:typeof import('./app').db;
const origin='http://localhost:5178',password='Synthetic-password-2026';
beforeAll(async()=>{if(!/^cloudkitchen_test(?:_[a-z0-9]+)?$/.test((process.env.DATABASE_URL||'').split('/').at(-1)||''))throw Error('Only isolated synthetic DB');process.env.NODE_ENV='production';process.env.PUBLIC_REVIEW='true';process.env.PUBLIC_PREVIEW_PASSWORD_AUTH='true';({app,db}=await import('./app'));await db.$connect()});
afterAll(async()=>{await db?.$disconnect()});
it('supports customer-only email/password review accounts; never enables Google or private workflows',async()=>{
  const q=request(app),email='preview-login-fixture@example.test';
  const h=await q.get('/api/health');expect(h.body.publicReview).toBe(true);expect(h.body.passwordAuthEnabled).toBe(true);expect(h.body.googleConfigured).toBe(false);
  for(const role of ['ADMIN','KITCHEN_OWNER']){const r=await q.post('/api/auth/register').set('Origin',origin).send({email:'rejected-'+role.toLowerCase()+'@example.test',name:'Synthetic',password,role});expect([400,403]).toContain(r.status)}
  const reg=await q.post('/api/auth/register').set('Origin',origin).send({email,name:'Synthetic review',password,role:'CUSTOMER'});expect(reg.status).toBe(201);expect(reg.body.user.role).toBe('CUSTOMER');expect(reg.body.user).not.toHaveProperty('passwordHash');
  const cookie1=(reg.headers['set-cookie'] as unknown as string[])[0];expect(cookie1).toContain('Secure');expect(cookie1).toContain('HttpOnly');expect(cookie1).toContain('SameSite=Lax');const c1=cookie1.split(';')[0];
  const stored=await db.user.findUnique({where:{email}});expect(stored?.passwordHash).not.toBe(password);expect(await argon2.verify(stored!.passwordHash,password)).toBe(true);
  const login=await q.post('/api/auth/login').set('Origin',origin).set('Cookie',c1).send({email,password});expect(login.status).toBe(200);
  const c2=(login.headers['set-cookie'] as unknown as string[])[0].split(';')[0];expect(c2).not.toBe(c1);
  expect((await q.get('/api/auth/me').set('Cookie',c1)).body.user).toBeNull();expect((await q.get('/api/auth/me').set('Cookie',c2)).body.user.email).toBe(email);
  for(const path of ['/api/auth/google/start','/api/auth/google/callback','/api/admin/overview','/api/orders','/api/addresses','/api/owner/kitchens'])expect((await q.get(path).set('Cookie',c2)).status).toBe(403);
  expect((await q.post('/api/auth/logout').set('Origin',origin).set('Cookie',c2)).status).toBe(200);
  expect((await q.get('/api/auth/me').set('Cookie',c2)).body.user).toBeNull();
});
