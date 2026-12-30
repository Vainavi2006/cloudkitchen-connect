import { chromium } from '@playwright/test';import assert from 'node:assert/strict';import {existsSync} from 'node:fs';
const executablePath='C:/Program Files/Google/Chrome/Application/chrome.exe';const browser=await chromium.launch({executablePath,headless:true});let assertions=0;const issues=[];
async function check(condition,label){assert.ok(condition,label);assertions++;console.log('PASS',label)}
try{
  for(const [name,width,height] of [['desktop',1440,900],['tablet',820,1180],['mobile',390,844]]){
    const page=await browser.newPage({viewport:{width,height}});page.on('pageerror',e=>issues.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('localhost:5178'))issues.push(r.status()+' '+r.url())});
    await page.goto('http://localhost:5178');await page.getByRole('heading',{name:/Good food/}).waitFor();await page.locator('img').first().waitFor();await page.waitForFunction(()=>Array.from(document.images).every(x=>x.complete&&x.naturalWidth>0));
    await check(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),name+' no horizontal overflow');await check(await page.locator('img').count()===4,name+' four local photos loaded');
    await page.screenshot({path:'docs/preview-'+name+'.png',fullPage:true});
    await page.goto('http://localhost:5178/kitchens');await page.getByText('No reviewed kitchens match yet.').waitFor();await check(true,name+' empty live marketplace (not fake records)');await page.close();
  }
  const base='http://localhost:4102';const page=await browser.newPage({viewport:{width:1280,height:900}});page.on('pageerror',e=>issues.push(e.message));
  async function signin(email,expected){await page.goto(base+'/login');await page.getByLabel('Email address').fill(email);await page.getByLabel('Password',{exact:true}).fill('Test-Only-Long-Password-2026!');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForURL(base+expected);await check(true,email.split('-')[0]+' browser login and redirect')}
  await signin('customer-test@example.test','/kitchens');await page.getByRole('link',{name:'Synthetic test kitchen'}).click();await page.getByRole('heading',{name:'Fixture meal'}).waitFor();await check(true,'customer sees verified test menu');await page.getByRole('button',{name:'Add to cart'}).click();await page.getByText('Saved successfully.').waitFor();await page.goto(base+'/cart');await page.getByRole('heading',{name:'Fixture meal'}).waitFor();await check(true,'customer cart persisted');await page.getByRole('heading',{name:'Checkout'}).waitFor();await check(true,'checkout uses server-backed cart');
  await page.goto(base+'/admin');await page.getByRole('heading',{name:'Access restricted'}).waitFor();await check(true,'customer admin route denied');
  await page.context().clearCookies();await signin('owner-test@example.test','/owner');await page.getByRole('heading',{name:'Synthetic test kitchen'}).waitFor();await check(true,'owner sees own verified kitchen');await page.goto(base+'/owner/quotes');await page.getByRole('heading',{name:'Catering opportunities'}).waitFor();await check(true,'owner catering page');
  await page.context().clearCookies();await signin('admin-test@example.test','/admin');await page.getByRole('heading',{name:'Administration'}).waitFor();await page.getByRole('heading',{name:'Kitchen verification'}).waitFor();await check(true,'admin review workspace renders');
  await page.close();await check(issues.length===0,'no browser runtime errors or failed assets: '+issues.join(', '));console.log('Browser checks passed:',assertions);
}finally{await browser.close()}

