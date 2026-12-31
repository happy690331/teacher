// 新版語音報讀系統步驟二：離線服務。必須和「新版語音報讀系統步驟二.html」、「多音字念法.js」放在同一個資料夾。
// 原則：有網路時抓最新版並存到平板；沒網路（或網路太慢、伺服器拒絕）時用平板上存的版本。
const CACHE = 'exam-reader-offline-v1';
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/';
const LIST_URL = 'https://api.github.com/repos/happy690331/teacher/contents/exam%20paper2';
const PDF_PREFIX = 'https://raw.githubusercontent.com/happy690331/teacher/';
const TIMEOUT_MS = 6000;

const CORE = [
    new URL('./新版語音報讀系統步驟二.html', self.location).href,
    new URL('./多音字念法.js', self.location).href,
    PDFJS + 'pdf.min.js',
    PDFJS + 'pdf.worker.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'
];
const TAILWIND = 'https://cdn.tailwindcss.com/'; // 不提供 CORS，要用 no-cors 存

// 去掉 ?v=... 之類的參數，版本號改了也能找到平板上的檔案
function keyOf(url) {
    const u = new URL(url);
    u.search = '';
    u.hash = '';
    return u.href;
}

function isOurs(url) {
    const key = keyOf(url);
    return CORE.includes(key) || key === TAILWIND || key === LIST_URL ||
        key.startsWith(PDFJS) || key.startsWith(PDF_PREFIX);
}

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await cache.addAll(CORE.map(url => new Request(url, { cache: 'reload' })));
        await cache.put(TAILWIND, await fetch(TAILWIND, { mode: 'no-cors' }));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.method !== 'GET' || !isOurs(request.url)) return;
    event.respondWith(respond(event, request));
});

async function respond(event, request) {
    const cache = await caches.open(CACHE);
    const key = keyOf(request.url);
    const cached = await cache.match(key);

    // PDF.js 的網址含固定版本號，內容不會變，有存就直接用
    if (cached && key.startsWith(PDFJS)) return cached;

    // 網頁本身一律向網站確認是不是最新版，不直接用瀏覽器留存的舊檔
    const latest = request.mode === 'navigate' ? fetch(request.url, { cache: 'no-cache' }) : fetch(request);
    const network = latest.then(async response => {
        if (response.ok || response.type === 'opaque') await cache.put(key, response.clone());
        return response;
    });
    if (!cached) return network;

    event.waitUntil(network.catch(() => {}));
    const timeout = new Promise(resolve => setTimeout(() => resolve(null), TIMEOUT_MS));
    try {
        const response = await Promise.race([network, timeout]);
        // 全班共用一個網路時，GitHub 可能因次數限制拒絕，這時也改用平板上的版本
        if (response && (response.ok || response.type === 'opaque')) return response;
    } catch (error) { /* 沒有網路 */ }
    return cached;
}
