# 🚀 Guia de Deploy - MedLab Scheduler

## Pré-requisitos

### 1. Firebase Setup
1. Criar projeto no [Firebase Console](https://console.firebase.google.com/)
2. Ativar Authentication (Email/Password)
3. Criar banco Firestore Database
4. Ativar Cloud Messaging para notificações push
5. Configurar regras de segurança do Firestore (usar arquivo `firestore.rules`)

### 2. Variáveis de Ambiente
Copie `.env.example` para `.env` e configure:

```bash
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=sua-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=seu-projeto-id
REACT_APP_FIREBASE_STORAGE_BUCKET=seu-projeto.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=seu-sender-id
REACT_APP_FIREBASE_APP_ID=seu-app-id
REACT_APP_FIREBASE_VAPID_KEY=sua-vapid-key

# App Configuration
REACT_APP_ADMIN_EMAIL=admin@medicina.edu
REACT_APP_PWA_ENABLED=true
REACT_APP_OFFLINE_ENABLED=true
```

## Deploy Local

### 1. Instalação
```bash
npm install
```

### 2. Configuração do Firebase
```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login no Firebase
firebase login

# Inicializar projeto
firebase init
```

### 3. Deploy das Regras do Firestore
```bash
firebase deploy --only firestore:rules
```

### 4. Executar Localmente
```bash
npm start
```

## Deploy em Produção

### 1. Build da Aplicação
```bash
npm run build
```

### 2. Deploy no Firebase Hosting
```bash
# Inicializar hosting
firebase init hosting

# Deploy
firebase deploy --only hosting
```

### 3. Deploy de Cloud Functions (Opcional)
```bash
# Navegar para pasta functions
cd functions

# Instalar dependências
npm install

# Deploy
firebase deploy --only functions
```

## Configurações Adicionais

### 1. PWA - Service Worker
O service worker está configurado em `public/firebase-messaging-sw.js`. Certifique-se de que:
- O arquivo está acessível em `/firebase-messaging-sw.js`
- As configurações do Firebase estão corretas
- VAPID key está configurada para notificações push

### 2. Manifesto PWA
O arquivo `public/manifest.json` está configurado para:
- Instalação como PWA
- Ícones adaptativos
- Shortcuts para ações rápidas
- Tema e cores personalizadas

### 3. Dados Iniciais
Para popular o banco com dados iniciais:

```javascript
// Executar no console do Firebase
// Criar usuário admin
const adminUser = {
  email: 'admin@medicina.edu',
  role: 'admin',
  name: 'Administrador',
  createdAt: new Date()
};

// Criar computadores
const computers = [
  { number: 1, name: 'PC-01', status: 'available', specs: 'Intel i5, 8GB RAM, Windows 10' },
  { number: 2, name: 'PC-02', status: 'available', specs: 'Intel i5, 8GB RAM, Windows 10' },
  // ... mais computadores
];

// Criar horários dos médicos
const schedules = [
  { doctorName: 'Dr. Alok', startTime: '12:00', endTime: '17:00', dayOfWeek: 'all' },
  { doctorName: 'Dr. Finório', startTime: '08:00', endTime: '12:00', dayOfWeek: 'all' },
  { doctorName: 'Dr. Marven', startTime: '18:00', endTime: '22:00', dayOfWeek: 'all' }
];
```

## Monitoramento e Manutenção

### 1. Logs
- Firebase Console > Functions > Logs
- Firebase Console > Authentication > Users
- Firebase Console > Firestore > Usage

### 2. Analytics
- Firebase Console > Analytics
- Performance Monitoring
- Crash Reporting

### 3. Backup
- Configurar backup automático do Firestore
- Exportar dados regularmente
- Manter backup das configurações

## Segurança

### 1. Regras do Firestore
As regras em `firestore.rules` implementam:
- Controle de acesso baseado em roles
- Validação de dados
- Proteção contra ataques
- Auditoria de operações

### 2. Authentication
- Verificação de email obrigatória
- Roles de usuário (user/admin)
- Sessões seguras
- Logout automático

### 3. HTTPS
- Sempre usar HTTPS em produção
- Configurar headers de segurança
- CSP (Content Security Policy)

## Troubleshooting

### Problemas Comuns

1. **Erro de CORS**
   - Verificar configurações do Firebase
   - Adicionar domínio autorizado

2. **Service Worker não funciona**
   - Verificar se está em HTTPS
   - Limpar cache do navegador
   - Verificar console para erros

3. **Notificações não chegam**
   - Verificar permissões do navegador
   - Confirmar VAPID key
   - Testar em diferentes navegadores

4. **PWA não instala**
   - Verificar manifest.json
   - Confirmar service worker
   - Testar critérios de instalação

## Performance

### Otimizações Implementadas
- Lazy loading de componentes
- Memoização com React.memo
- Virtualização de listas longas
- Compressão de imagens
- Cache de dados do Firestore
- Service Worker para cache offline

### Métricas Recomendadas
- First Contentful Paint < 2s
- Largest Contentful Paint < 4s
- Cumulative Layout Shift < 0.1
- First Input Delay < 100ms

## Suporte

Para suporte técnico:
1. Verificar logs do Firebase Console
2. Consultar documentação do Firebase
3. Revisar issues conhecidos no GitHub
4. Contactar equipe de desenvolvimento

---

**Versão:** 1.0.0  
**Última atualização:** Dezembro 2024  
**Desenvolvido por:** Equipe MedLab Scheduler
