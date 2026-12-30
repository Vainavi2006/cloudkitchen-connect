import {OAuth2Client} from 'google-auth-library';
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {z} from 'zod';
export type GoogleConfig={clientId:string;clientSecret:string;redirectUri:string};
export function googleConfig():GoogleConfig|null{
  const clientId=process.env.GOOGLE_CLIENT_ID,clientSecret=process.env.GOOGLE_CLIENT_SECRET,redirectUri=process.env.GOOGLE_REDIRECT_URI;
  if(!clientId||!clientSecret||!redirectUri)return null;
  try{const uri=new URL(redirectUri);if(uri.pathname!=='/api/auth/google/callback'||uri.search||uri.hash||uri.username||uri.password||!(uri.protocol==='https:'||(!process.env.RENDER&&uri.protocol==='http:'&&['localhost','127.0.0.1'].includes(uri.hostname))))return null;return {clientId,clientSecret,redirectUri};}catch{return null;}
}
export const newOpaque=()=>randomBytes(32).toString('base64url');
export const hashOpaque=(s:string)=>createHash('sha256').update(s).digest('hex');
export const sameOpaque=(a:string,b:string)=>timingSafeEqual(Buffer.from(hashOpaque(a),'hex'),Buffer.from(hashOpaque(b),'hex'));
export function googleAuthorizationURL(config:GoogleConfig,state:string,nonce:string,verifier:string){
  const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search=new URLSearchParams({client_id:config.clientId,redirect_uri:config.redirectUri,response_type:'code',scope:'openid email profile',state,nonce,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256',access_type:'online',prompt:'select_account'}).toString();
  return url.toString();
}
export function verifiedGoogleIdentity(payload:unknown,config:GoogleConfig,nonceHash:string){
  const claims=z.object({iss:z.enum(['https://accounts.google.com','accounts.google.com']),aud:z.string(),azp:z.string().optional(),sub:z.string().min(1).max(255),email:z.string().email().max(254),email_verified:z.literal(true),name:z.string().max(300).optional(),nonce:z.string().min(20).max(200),exp:z.number()}).parse(payload);
  if(claims.aud!==config.clientId||(claims.azp&&claims.azp!==config.clientId)||claims.exp<=Date.now()/1000||!sameOpaque(hashOpaque(claims.nonce),nonceHash))throw Error('Google identity validation failed');
  const email=claims.email.toLowerCase();return {sub:claims.sub,email,name:(claims.name?.trim()||email.split('@')[0]).slice(0,100)};
}
export async function exchangeGoogleCode(config:GoogleConfig,code:string,verifier:string,nonceHash:string){
  const client=new OAuth2Client(config.clientId,config.clientSecret,config.redirectUri);
  const {tokens}=await client.getToken({code,codeVerifier:verifier,redirect_uri:config.redirectUri});
  if(!tokens.id_token)throw Error('Google did not issue an identity token');
  const ticket=await client.verifyIdToken({idToken:tokens.id_token,audience:config.clientId});
  return verifiedGoogleIdentity(ticket.getPayload(),config,nonceHash);
}

