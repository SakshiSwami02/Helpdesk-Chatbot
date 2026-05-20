# 🎓 SKIT College Helpdesk AI Chatbot

A **production-ready, full-stack AI-powered chatbot** designed for Sri Krishna Institute of Technology (SKIT) College. Built with modern web technologies and best practices, this intelligent helpdesk system answers student queries about admissions, courses, fees, placements, hostels, and more.

![SKIT Helpdesk AI](https://img.shields.io/badge/SKIT-Helpdesk%20AI-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=for-the-badge&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=for-the-badge&logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)

## ✨ Features

### 🤖 AI Chatbot
- **OpenAI GPT-4 Integration** for intelligent responses
- **Context-Aware Conversations** with memory
- **Streaming Responses** for real-time interaction
- **FAQ Fallback** when AI is unavailable
- **Confidence Scoring** for response accuracy
- **Suggested Questions** based on context

### 🔐 Authentication & Security
- **JWT-based Authentication** with refresh tokens
- **Secure HTTP-only Cookies**
- **Role-based Access Control** (Student, Admin, SuperAdmin)
- **Rate Limiting** per endpoint
- **Input Sanitization** & XSS Protection
- **Helmet.js** security headers

### 👨‍💼 Admin Dashboard
- **Real-time Analytics** (users, conversations, response time)
- **Daily/Weekly/Monthly Statistics**
- **Top Queries Analysis**
- **Category Distribution Charts**
- **Unresolved Query Tracking**
- **User Activity Monitoring**
- **FAQ Management** (Create, Edit, Delete)
- **Data Export** capabilities

### 💬 Chat Features
- **Conversation History** with sidebar
- **Message Persistence**
- **Typing Indicators**
- **Markdown Support** with code blocks
- **Conversation Management** (Delete, Archive)
- **Responsive Design** (Mobile & Desktop)
- **Dark/Light Theme Toggle**

### 📚 FAQ System
- **Category-based Organization**
- **Full-text Search**
- **Usage Analytics**
- **Confidence Scoring**
- **Tag-based Filtering**

### 🎨 Modern UI/UX
- **React + Vite** for fast development
- **Tailwind CSS** with custom theme
- **Framer Motion** animations
- **Shadcn/UI Components**
- **Glassmorphism Design**
- **Responsive Layout**
- **Progressive Web App (PWA)** support

## 🏗️ Architecture

```
skit-helpdesk-ai/
├── 📁 client/                  # React Frontend
│   ├── src/
│   │   ├── components/         # UI Components
│   │   ├── pages/             # Page Components
│   │   ├── services/          # API Services
│   │   ├── stores/            # Zustand State
│   │   └── types/             # TypeScript Types
│   ├── Dockerfile
│   └── package.json
│
├── 📁 server/                  # Node.js Backend
│   ├── src/
│   │   ├── config/            # Database & OpenAI
│   │   ├── controllers/       # Route Handlers
│   │   ├── middleware/        # Auth, Validation, Security
│   │   ├── models/            # Mongoose Schemas
│   │   ├── routes/            # API Routes
│   │   ├── services/          # Business Logic
│   │   ├── types/             # TypeScript Types
│   │   └── utils/             # Helpers & Utilities
│   ├── tests/                 # Jest Tests
│   ├── Dockerfile
│   └── package.json
│
├── 📁 docker/                 # Docker Compose
├── 📁 nginx/                  # Nginx Configuration
├── 📁 .github/workflows/      # CI/CD Pipeline
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- MongoDB 7+
- OpenAI API Key (optional)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/skit-helpdesk-ai.git
cd skit-helpdesk-ai
```

2. **Install dependencies**
```bash
# Install all dependencies (root, server, client)
npm run setup
```

3. **Environment Setup**
```bash
# Server environment
cp server/.env.example server/.env

# Edit server/.env and add:
# - MONGODB_URI
# - JWT secrets
# - OPENAI_API_KEY (optional)
```

4. **Start Development Servers**
```bash
# Start MongoDB (if using Docker)
docker-compose -f docker/docker-compose.dev.yml up -d

# Start all services (concurrently)
npm run dev

# Or start individually:
npm run server:dev
npm run client:dev
```

5. **Seed Database**
```bash
cd server
npm run seed
```

### Default Credentials
- **Admin**: admin@skit.edu.in / Admin@123
- **Test User**: Register through the UI

## 🐳 Docker Deployment

### Production Deployment
```bash
# Build and run all services
cd docker
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Development with Docker
```bash
# Start only database services
docker-compose -f docker/docker-compose.dev.yml up -d

# Run frontend and backend locally
npm run dev
```

## 📊 API Documentation

### Authentication Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/me` | Get current user |

### Chat Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/message` | Send message |
| POST | `/api/chat/stream` | Stream message (SSE) |
| GET | `/api/chat/conversations` | Get conversations |
| GET | `/api/chat/conversations/:id` | Get conversation |
| DELETE | `/api/chat/conversations/:id` | Delete conversation |

### FAQ Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/faqs` | Get all FAQs |
| GET | `/api/faqs/search` | Search FAQs |
| GET | `/api/faqs/categories` | Get categories |
| POST | `/api/faqs` | Create FAQ (Admin) |
| PUT | `/api/faqs/:id` | Update FAQ (Admin) |
| DELETE | `/api/faqs/:id` | Delete FAQ (Admin) |

### Admin Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard stats |
| GET | `/api/admin/stats/daily` | Daily statistics |
| GET | `/api/admin/activity` | User activity |
| GET | `/api/admin/queries/top` | Top queries |
| GET | `/api/admin/health` | System health |

## 🧪 Testing

```bash
# Run server tests
cd server
npm test

# Run client tests
cd client
npm test

# Run all tests
npm test
```

## 🔧 Environment Variables

### Server (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skit_helpdesk
JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret
OPENAI_API_KEY=your-openai-api-key
CLIENT_URL=http://localhost:5173
```

### Client (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🛡️ Security Features

- ✅ JWT Authentication with HTTP-only cookies
- ✅ Rate limiting per endpoint
- ✅ Helmet.js security headers
- ✅ CORS configuration
- ✅ MongoDB injection protection
- ✅ XSS protection middleware
- ✅ Input validation & sanitization
- ✅ Password hashing with bcrypt

## 📈 Performance Optimizations

- ⚡ Vite for fast HMR and builds
- ⚡ React Query for efficient data fetching
- ⚡ Debounced search inputs
- ⚡ Optimistic UI updates
- ⚡ Lazy loading for routes
- ⚡ Docker multi-stage builds
- ⚡ Nginx gzip compression
- ⚡ Static asset caching

## 🎯 Future Enhancements

- [ ] Voice input support
- [ ] Chat export to PDF
- [ ] Real-time notifications with Socket.io
- [ ] Multi-language support
- [ ] Email notifications
- [ ] Advanced analytics with charts
- [ ] Mobile app (React Native)
- [ ] Chat widget for external sites

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Sri Krishna Institute of Technology for the project opportunity
- OpenAI for the GPT API
- The open-source community for amazing tools

## 📞 Support

For support, email support@skit.edu.in or join our Slack channel.

---

**Built with ❤️ for SKIT College**
