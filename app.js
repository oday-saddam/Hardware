const output = document.getElementById("output");
const statusEl = document.getElementById("status");

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}

function updateStatus() {
  statusEl.textContent = navigator.onLine
    ? "متصل بالإنترنت"
    : "يعمل بدون إنترنت";
}

window.addEventListener("online", updateStatus);
window.addEventListener("offline", updateStatus);
updateStatus();

async function openCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false
    });

    document.querySelector("video").srcObject = stream;
    output.textContent = "تم تشغيل الكاميرا";
  } catch (err) {
    output.textContent = "فشل تشغيل الكاميرا: " + err.message;
  }
}

function getLocation() {
  if (!navigator.geolocation) {
    output.textContent = "GPS غير مدعوم";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    pos => {
      output.textContent =
        "Latitude: " + pos.coords.latitude + "\n" +
        "Longitude: " + pos.coords.longitude;
    },
    err => {
      output.textContent = "فشل تحديد الموقع: " + err.message;
    }
  );
}

async function notifyMe() {
  if (!("Notification" in window)) {
    output.textContent = "الإشعارات غير مدعومة";
    return;
  }

  const permission = await Notification.requestPermission();

  if (permission === "granted") {
    new Notification("PWA يعمل!", {
      body: "ده إشعار من التطبيق"
    });
  } else {
    output.textContent = "تم رفض الإشعارات";
  }
}

function vibrate() {
  if ("vibrate" in navigator) {
    navigator.vibrate([200, 100, 200]);
    output.textContent = "تم تشغيل الاهتزاز";
  } else {
    output.textContent = "الاهتزاز غير مدعوم";
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("pwa-demo-db", 1);

    request.onupgradeneeded = () => {
      request.result.createObjectStore("notes", {
        keyPath: "id",
        autoIncrement: true
      });
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveNote() {
  const text = document.getElementById("note").value;

  if (!text) {
    output.textContent = "اكتب ملاحظة أولاً";
    return;
  }

  const db = await openDB();
  const tx = db.transaction("notes", "readwrite");
  tx.objectStore("notes").add({
    text,
    createdAt: new Date().toISOString()
  });

  output.textContent = "تم الحفظ محلياً بدون إنترنت";
}

async function loadNotes() {
  const db = await openDB();
  const tx = db.transaction("notes", "readonly");
  const request = tx.objectStore("notes").getAll();

  request.onsuccess = () => {
    output.textContent = JSON.stringify(request.result, null, 2);
  };
}