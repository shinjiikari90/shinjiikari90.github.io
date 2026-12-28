/* 슬로웤(slowalk) Service Worker — 백그라운드 웹 푸시 수신/알림 클릭 처리 */
'use strict';

self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

// 구간 전환 푸시 수신 → 시스템 알림 표시 (화면이 꺼져 있어도 표시됨)
self.addEventListener('push', (event) => {
    let data = {};
    try {
        data = event.data ? event.data.json() : {};
    } catch (e) {
        try {
            data = { title: '슬로웤', body: event.data ? event.data.text() : '' };
        } catch (e2) {
            data = {};
        }
    }
    const title = data.title || '슬로웤';
    const options = {
        body: data.body || '',
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: data.tag || 'slowalk',
        renotify: true,
        data: { url: data.url || './' },
    };
    event.waitUntil(self.registration.showNotification(title, options));
});

// 알림 클릭 → 이미 열린 슬로웤 창이 있으면 포커스, 없으면 새로 열기
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const rel = (event.notification.data && event.notification.data.url) || './';
    const targetUrl = new URL(rel, self.registration.scope).href;
    event.waitUntil((async () => {
        const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clientList) {
            if (client.url.startsWith(self.registration.scope)) {
                try {
                    if ('focus' in client) await client.focus();
                } catch (e) { /* ignore */ }
                if (client.url !== targetUrl && 'navigate' in client) {
                    try { await client.navigate(targetUrl); } catch (e) { /* ignore */ }
                }
                return;
            }
        }
        if (self.clients.openWindow) await self.clients.openWindow(targetUrl);
    })());
});
