# 🏥💻 MedLab Scheduler

**Sistema de Gestão da Sala de Informática - Faculdade de Medicina**

Um sistema moderno e futurístico para gerenciar escalas de monitores, reservas de computadores e recursos da sala de informática, com design integrado entre medicina e tecnologia.

## ✨ Características

- 🎨 **Design Moderno**: Interface futurística com tema médico-tecnológico
- 🔐 **Autenticação Firebase**: Login seguro para usuários e administradores
- 📱 **Responsivo**: Funciona perfeitamente em desktop e mobile
- 🌙 **Tema Escuro**: Design elegante com cores médicas
- ⚡ **Performance**: Construído com React + TypeScript + Material-UI

## 🚀 Funcionalidades

### 👨‍💼 Para Administradores
- 📊 Dashboard com estatísticas em tempo real
- 📅 Gestão de escalas de monitores
- 💻 Monitoramento de computadores
- 📋 Gestão de reservas
- 🔧 Relatórios de problemas
- 👥 Gestão de usuários

### 🎓 Para Usuários (Estudantes/Professores)
- 📱 Dashboard personalizado
- 💻 Visualização de computadores disponíveis
- 📅 Sistema de reservas
- 🆘 Reportar problemas técnicos
- 📊 Histórico de uso

## 🛠️ Tecnologias

- **Frontend**: React 19 + TypeScript
- **UI Framework**: Material-UI (MUI)
- **Autenticação**: Firebase Auth
- **Banco de Dados**: Firebase Firestore
- **Upload de Imagens**: Cloudinary
- **Roteamento**: React Router
- **Estilização**: Material-UI + CSS-in-JS

## 📋 Pré-requisitos

- Node.js 16+
- npm ou yarn
- Conta Firebase
- Conta Cloudinary (opcional)

## ⚙️ Configuração

### 1. Clone o repositório
```bash
git clone <repository-url>
cd medical-lab-scheduler
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente

Copie o arquivo `.env.example` para `.env` e configure:

```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=sua_api_key_aqui
REACT_APP_FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=seu_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=seu_projeto.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=seu_sender_id
REACT_APP_FIREBASE_APP_ID=seu_app_id

# Cloudinary Configuration (Opcional)
REACT_APP_CLOUDINARY_CLOUD_NAME=seu_cloud_name
REACT_APP_CLOUDINARY_API_KEY=sua_api_key
REACT_APP_CLOUDINARY_API_SECRET=seu_api_secret

# App Configuration
REACT_APP_ADMIN_EMAIL=admin@medicina.edu
```

### 4. Configure o Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
2. Ative Authentication (Email/Password)
3. Crie um banco Firestore
4. Configure as regras de segurança
5. Copie as credenciais para o `.env`

### 5. Execute o projeto
```bash
npm start
```

O sistema estará disponível em `http://localhost:3000`

## 👤 Usuários de Teste

### Administrador
- **Email**: admin@medicina.edu
- **Senha**: (configure no Firebase)

### Usuário Regular
- **Email**: usuario@medicina.edu
- **Senha**: (configure no Firebase)

## 📁 Estrutura do Projeto

```
src/
├── components/
│   ├── admin/          # Componentes administrativos
│   ├── auth/           # Autenticação
│   ├── layout/         # Layout e navegação
│   └── user/           # Componentes do usuário
├── contexts/           # Contextos React
├── config/             # Configurações
├── theme/              # Tema Material-UI
├── types/              # Definições TypeScript
└── App.tsx             # Componente principal
```

## 🎨 Design System

### Cores Principais
- **Medical Blue**: `#0066CC` - Cor primária médica
- **Tech Cyan**: `#00E5FF` - Cor secundária tecnológica
- **Medical Green**: `#4CAF50` - Sucesso/Disponível
- **Warning Amber**: `#FF9800` - Atenção
- **Critical Red**: `#F44336` - Erro/Crítico

### Tipografia
- **Fonte**: Inter (moderna e legível)
- **Hierarquia**: H1-H6 com gradientes
- **Corpo**: Texto claro e acessível

## 🚀 Deploy

### Build de Produção
```bash
npm run build
```

### Deploy no Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.

## 📞 Suporte

Para suporte técnico, entre em contato:
- 📧 Email: suporte@medicina.edu
- 🏥 Faculdade de Medicina - Sala de Informática

---

**Desenvolvido com ❤️ para a Faculdade de Medicina**
