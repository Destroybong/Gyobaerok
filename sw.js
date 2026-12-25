'use strict';
// Bump this revision on EVERY deployment. Cache only the static application.
const CACHE_PREFIX='gyobaerok-static-';
const CACHE_NAME=CACHE_PREFIX+'v1.0.0';
const APP_ROOT=self.registration.scope;
const INDEX=new URL('index.html',APP_ROOT).href;
const ASSETS=['index.html','manifest.webmanifest','icons/icon-64.png','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'].map(a=>new URL(a,APP_ROOT).href);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(CACHE_PREFIX)&&k!==CACHE_NAME).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('message',event=>{
 if(event.data?.type==='SKIP_WAITING')self.skipWaiting();
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(!url.href.startsWith(APP_ROOT)||url.origin!==self.location.origin)return;
 // Do not cache or transmit any user records; the app stores them in IndexedDB.
 if(req.mode==='navigate'){
  event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);return (await cache.match(INDEX))||fetch(req)})());
 }else if(ASSETS.includes(url.href)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);return (await cache.match(url.href))||fetch(req)})());
 }
});
