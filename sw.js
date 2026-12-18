// HSM Check sheets — offline cache. เปลี่ยนเลขเวอร์ชันทุกครั้งที่อัปเดตไฟล์ index.html (เมนู EEHSM), startup.html, motor-temp.html, fault-lookup.html, flow-lube.html, descale-lube.html, cooling-fan.html, mill-motor.html, hyd-pump.html, gauge-water-air.html, hpc-air.html, earth-leak.html, special-gauge.html, photo-sensor.html, sg-preset.html หรือ odg-viewer.html
const CACHE = "hsm-check-1.26.0";  // ← เลขนี้แสดงที่หน้า HUB (index.html) ด้วย: ขยับทุกครั้งที่ push
const BUILD = "2026-12-18";        // ← วันที่ push (ปี-เดือน-วัน) แสดงคู่กับเลขเวอร์ชัน
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./eehsm-icon-180.png", "./eehsm-icon-192.png", "./eehsm-icon-512.png",
  "./startup.html", "./startup-manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png",
  "./motor-temp.html", "./motor-manifest.webmanifest", "./motor-icon-180.png", "./motor-icon-192.png", "./motor-icon-512.png",
  "./fault-lookup.html", "./fault-manifest.webmanifest", "./fault-icon-180.png", "./fault-icon-192.png", "./fault-icon-512.png",
  "./flow-lube.html", "./flow-manifest.webmanifest", "./flow-icon-180.png", "./flow-icon-192.png", "./flow-icon-512.png",
  "./descale-lube.html", "./descale-manifest.webmanifest", "./descale-icon-180.png", "./descale-icon-192.png", "./descale-icon-512.png",
  "./cooling-fan.html", "./fan-manifest.webmanifest", "./fan-icon-180.png", "./fan-icon-192.png", "./fan-icon-512.png",
  "./mill-motor.html", "./mill-manifest.webmanifest", "./mill-icon-180.png", "./mill-icon-192.png", "./mill-icon-512.png",
  "./hyd-pump.html", "./hyd-manifest.webmanifest", "./hyd-icon-180.png", "./hyd-icon-192.png", "./hyd-icon-512.png",
  "./gauge-water-air.html", "./gauge-manifest.webmanifest", "./gauge-icon-180.png", "./gauge-icon-192.png", "./gauge-icon-512.png",
  "./hpc-air.html", "./hpcair-manifest.webmanifest", "./hpcair-icon-180.png", "./hpcair-icon-192.png", "./hpcair-icon-512.png",
  "./special-gauge.html", "./spgauge-manifest.webmanifest", "./spgauge-icon-180.png", "./spgauge-icon-192.png", "./spgauge-icon-512.png",
  "./earth-leak.html", "./earth-manifest.webmanifest", "./earth-icon-180.png", "./earth-icon-192.png", "./earth-icon-512.png",
  "./photo-sensor.html", "./psensor-manifest.webmanifest", "./psensor-icon-180.png", "./psensor-icon-192.png", "./psensor-icon-512.png",
  "./sg-preset.html", "./sg-manifest.webmanifest", "./sg-icon-180.png", "./sg-icon-192.png", "./sg-icon-512.png",
  "./odg-viewer.html", "./odg-manifest.webmanifest", "./odg-icon-180.png", "./odg-icon-192.png", "./odg-icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("message", e => { if (e.data === "ver" && e.ports[0]) e.ports[0].postMessage({ ver: CACHE, build: BUILD }); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (/\/sw\.js$/.test(new URL(req.url).pathname)) return; // เช็กเวอร์ชัน: ต้องถามเซิร์ฟเวอร์จริงเสมอ (ไม่ใช้สำเนา)
  const isPage = req.mode === "navigate" || /\.(html|webmanifest)$|\/$/.test(new URL(req.url).pathname);
  if (isPage) {
    // หน้าใบตรวจ: มีเน็ต = โหลดตัวล่าสุดจากเซิร์ฟเวอร์ทันที (แล้วเก็บสำเนาไว้) · ไม่มีเน็ต = ใช้สำเนาในเครื่อง
    e.respondWith(caches.open(CACHE).then(c =>
      fetch(req, { cache: "no-store" }).then(res => { if (res.ok) c.put(req, res.clone()); return res; })
        .catch(() => c.match(req, { ignoreSearch: true }).then(hit => hit || c.match("./index.html")))));
    return;
  }
  // รูป/ไอคอน: ใช้ไฟล์ในเครื่องก่อน แล้วค่อยอัปเดตจากเซิร์ฟเวอร์เบื้องหลัง
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
