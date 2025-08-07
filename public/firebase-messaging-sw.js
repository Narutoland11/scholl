// Firebase Messaging Service Worker
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  projectId: "your-project-id",
  storageBucket: "your-storage-bucket",
  messagingSenderId: "your-messaging-sender-id",
  appId: "your-app-id"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

// Manipular mensagens em segundo plano
messaging.onBackgroundMessage(function(payload) {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/logo192.png',
    badge: '/logo192.png',
    tag: payload.data?.tag || 'default',
    requireInteraction: payload.data?.requireInteraction === 'true',
    actions: payload.data?.actions ? JSON.parse(payload.data.actions) : [],
    data: payload.data
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Manipular cliques em notificações
self.addEventListener('notificationclick', function(event) {
  console.log('[firebase-messaging-sw.js] Notification click received.');

  event.notification.close();

  // Ação baseada no tipo de notificação
  const action = event.action;
  const data = event.notification.data;

  if (action === 'view') {
    // Abrir aplicação na página de reservas
    event.waitUntil(
      clients.openWindow('/dashboard')
    );
  } else if (action === 'cancel') {
    // Lógica para cancelar reserva (seria implementada via API)
    console.log('Cancelar reserva solicitado');
  } else if (action === 'extend') {
    // Lógica para estender sessão
    console.log('Estender sessão solicitado');
  } else {
    // Ação padrão - abrir aplicação
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});
