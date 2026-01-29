# 🏥 NICOTINE Clinic Management System - Complete Package

## Professional Medical Management Solution

A full-stack, real-time clinic management system with modern UI/UX, comprehensive features, and production-ready deployment.

---

## 📦 Package Contents

```
nicotine-clinic/
├── client/                  # Frontend Application
│   ├── index.html          # Main HTML (Professional Medical Theme)
│   ├── styles.css          # Advanced CSS (Animations, Dark Mode)
│   └── app.js              # JavaScript Application (Socket.io, Real-time)
├── server/                  # Backend Application
│   └── index.js            # Node.js Server (v3.1 - Modernized)
├── database/               # SQLite Database (Auto-created)
├── uploads/                # File Uploads (Auto-created)
├── .env.template           # Environment Template
├── .gitignore             # Git Ignore Rules
├── package.json           # Dependencies
├── Procfile               # Heroku Config
└── README.md              # This File
```

---

## ✨ Features

### 🎨 **Professional UI/UX**
- Modern medical-themed design
- Smooth animations and micro-interactions
- Dark mode support
- Fully responsive (mobile, tablet, desktop)
- Arabic RTL support
- Accessibility compliant

### ⚡ **Real-Time Capabilities**
- Socket.io integration
- Live notifications across departments
- Instant updates (Lab results, Prescriptions, Appointments)
- Real-time dashboard statistics
- Activity feed

### 🏥 **Clinical Modules**
- **Patient Management** - Complete medical records
- **Appointments** - Scheduling system
- **Laboratory** - Test orders and results
- **Pharmacy** - Prescriptions and inventory
- **Nursing** - Care orders and monitoring
- **Radiology** - Ultrasound orders and imaging
- **Payments** - Cash and Bankak (QR code)

### 🔒 **Security**
- JWT authentication
- Role-based access control (RBAC)
- Password hashing (bcryptjs)
- Input validation
- SQL injection prevention

### 📊 **Analytics**
- Dashboard with live statistics
- Patient demographics
- Revenue tracking
- Popular tests analysis
- Activity logging

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
```bash
# Node.js 16+ required
node --version  # Should be v16 or higher
npm --version   # Should be v8 or higher
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment
```bash
cp .env.template .env
nano .env  # Edit with your settings
```

**Required Configuration:**
```env
PORT=3000
NODE_ENV=development
SECRET_KEY=your-32-character-minimum-secret-key
CORS_ORIGIN=*
DATABASE_PATH=./database/nicotine.db
BANKAK_ACCOUNT=YOUR_BANKAK_ACCOUNT
```

### 4. Start Server
```bash
npm start
```

### 5. Access Application
```
http://localhost:3000
```

**Default Login Credentials:**
| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Doctor | `doctor` | `123` |
| Lab | `lab` | `123` |
| Pharmacy | `pharmacy` | `123` |
| Nurse | `nurse` | `123` |
| Ultrasound | `ultrasound` | `123` |
| Reception | `reception` | `123` |

⚠️ **Change all passwords after first login!**

---

## ☁️ Deploy to Render.com (Recommended)

### Step 1: Prepare Repository

```bash
# Initialize Git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: NICOTINE Clinic v3.1"

# Create GitHub repository and push
git remote add origin https://github.com/YOUR_USERNAME/nicotine-clinic.git
git branch -M main
git push -u origin main
```

### Step 2: Create Render Service

1. Go to https://render.com
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure:

```yaml
Name: nicotine-clinic
Environment: Node
Build Command: npm install
Start Command: npm start
```

### Step 3: Add Environment Variables

| Key | Value | Required |
|-----|-------|----------|
| `NODE_ENV` | `production` | ✅ |
| `SECRET_KEY` | Generate 32+ chars | ✅ |
| `CORS_ORIGIN` | `*` or your domain | ✅ |
| `BANKAK_ACCOUNT` | Your account number | Optional |

**Generate SECRET_KEY:**
```bash
openssl rand -base64 32
# OR
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 4: Deploy

Click **"Create Web Service"**

Render will:
- ✅ Install dependencies
- ✅ Build the application
- ✅ Start the server
- ✅ Provide your live URL

**Expected URL:** `https://nicotine-clinic-xxxx.onrender.com`

### Step 5: Verify Deployment

```bash
curl https://your-app.onrender.com/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "timestamp": "2026-01-28T12:00:00.000Z",
  "uptime": 120.5,
  "environment": "production",
  "version": "3.1.0"
}
```

---

## 🎯 Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite3** - Database (async, no compilation)
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads
- **QRCode** - Payment QR generation

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Advanced styling (Grid, Flexbox, Animations)
- **Vanilla JavaScript** - No framework dependencies
- **Socket.io Client** - Real-time updates
- **Font Awesome** - Icons
- **Google Fonts** - Typography (IBM Plex Arabic, Cairo)

### Database
- **SQLite3** - Lightweight, serverless
- **WAL Mode** - Better concurrency
- **Foreign Keys** - Referential integrity

---

## 📱 User Roles & Permissions

### 🔐 Admin
- Full system access
- User management
- Activity monitoring
- All clinical modules

### 👨‍⚕️ Doctor
- Patient management
- Medical records
- Prescriptions
- Lab orders
- Radiology orders
- Nursing orders

### 🧪 Lab
- View lab orders
- Enter results
- Mark tests complete

### 💊 Pharmacy
- View prescriptions
- Dispense medications
- Manage inventory
- Check drug interactions

### 💉 Nurse
- View nursing orders
- Administer medications
- Update care status

### 🔬 Ultrasound/Radiology
- View imaging orders
- Upload images
- Enter reports

### 📋 Reception
- Patient registration
- Appointments
- Payments

---

## 🎨 UI Features

### Animations
- Page transitions (fade, slide)
- Loading states
- Hover effects
- Toast notifications
- Real-time updates

### Responsive Design
- Mobile-first approach
- Tablet optimization
- Desktop layouts
- Touch-friendly interfaces

### Accessibility
- Semantic HTML
- ARIA labels
- Keyboard navigation
- Screen reader support

### Theme System
- Light mode (default)
- Dark mode
- Persistent preference
- Smooth transitions

---

## 🔧 Development

### File Structure
```
client/
├── index.html          # Main application shell
├── styles.css          # Complete styling system
└── app.js              # Application logic

server/
└── index.js            # API server & Socket.io

database/
└── nicotine.db         # SQLite database (auto-created)
```

### Adding New Features

1. **Frontend (client/app.js)**
```javascript
// Add new view function
function loadMyNewFeature() {
    const content = document.getElementById('main-content');
    content.innerHTML = `
        <div class="my-feature fade-in">
            <!-- Your HTML -->
        </div>
    `;
}

// Add to menu
{ 
    id: 'my-feature', 
    icon: 'fas fa-star', 
    label: 'ميزتي الجديدة', 
    roles: ['admin'] 
}
```

2. **Backend (server/index.js)**
```javascript
// Add new route
app.get('/api/my-feature', authenticateToken, asyncHandler(async (req, res) => {
    const data = await db.all('SELECT * FROM my_table');
    res.json(data);
}));
```

3. **Real-time (Socket.io)**
```javascript
// Emit event
emitRealTimeUpdate('my_feature_updated', { id: 1 });

// Listen to event
socket.on('my_feature_updated', (data) => {
    console.log('Feature updated:', data);
});
```

---

## 📊 API Endpoints

### Authentication
```
POST /api/login
POST /api/change-password
```

### Patients
```
GET    /api/patients
GET    /api/patients/:id
POST   /api/patients
PUT    /api/patients/:id
DELETE /api/patients/:id
```

### Lab Tests
```
GET  /api/lab-tests
GET  /api/lab-tests/pending
POST /api/lab-tests
PUT  /api/lab-tests/:id
```

### Prescriptions
```
GET  /api/prescriptions
GET  /api/prescriptions/active
POST /api/prescriptions
PUT  /api/prescriptions/:id/dispense
```

### Full API documentation in server code comments.

---

## 🔔 Real-Time Events

### Emitted Events
- `patient_created` - New patient registered
- `lab_test_created` - New lab order
- `lab_test_updated` - Results ready
- `prescription_created` - New prescription
- `prescription_dispensed` - Medicine given
- `nursing_order_created` - New nursing order
- `ultrasound_order_created` - New scan order
- `inventory_updated` - Stock changed
- `activity_logged` - User action

### Client Implementation
```javascript
socket.on('lab_test_created', (data) => {
    if (APP_STATE.user.role === 'lab') {
        showToast('طلب فحص جديد!', 'info');
        refreshLabQueue();
    }
});
```

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Linux/Mac
lsof -i :3000
kill -9 <PID>

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Database Locked
```bash
# Kill all Node processes
ps aux | grep node
kill -9 <PID>
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Render Build Fails
- Check Node.js version (must be 16+)
- Verify package.json is valid JSON
- Ensure all dependencies are in `dependencies`, not `devDependencies`

---

## 🔒 Security Best Practices

1. **Change Default Passwords**
   ```bash
   # Login as admin and go to user management
   # Update all default user passwords
   ```

2. **Secure SECRET_KEY**
   ```bash
   # Use strong, random key (32+ characters)
   openssl rand -base64 32
   ```

3. **CORS Configuration**
   ```env
   # In production, set to your domain
   CORS_ORIGIN=https://yourdomain.com
   ```

4. **Database Backups**
   ```bash
   # Backup database regularly
   cp database/nicotine.db database/backup-$(date +%Y%m%d).db
   ```

5. **HTTPS**
   - Render provides HTTPS automatically
   - For custom domains, use SSL certificates

---

## 📈 Performance

### Frontend
- Lazy loading (views loaded on demand)
- Debounced search inputs
- Optimized animations (CSS only)
- Minimal JavaScript framework

### Backend
- Async/await (non-blocking I/O)
- Database connection pooling
- WAL mode for SQLite
- Indexed queries

### Network
- Socket.io binary transport
- Compression enabled
- Static file caching

---

## 🧪 Testing

### Health Check
```bash
curl http://localhost:3000/health
```

### Login Test
```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Real-time Test
1. Open two browser windows
2. Login with different roles
3. Create a patient in window 1
4. Verify real-time update in window 2

---

## 📞 Support

**Developer:** Mohammed Elsir  
**GitHub:** https://github.com/mohammedelsir95-maker/nicotine-clinic  
**Version:** 3.1.0  
**Location:** Sudan 🇸🇩  

---

## 📝 License

MIT License - Free for commercial and personal use

---

## 🎉 Credits

- **Design**: Modern Medical Theme
- **Icons**: Font Awesome
- **Fonts**: Google Fonts (IBM Plex Arabic, Cairo)
- **Real-time**: Socket.io
- **Database**: SQLite

---

## 🌟 Features Roadmap

### Phase 1 (Current - v3.1)
- ✅ Patient management
- ✅ Appointments
- ✅ Lab tests
- ✅ Prescriptions
- ✅ Pharmacy inventory
- ✅ Real-time updates
- ✅ Modern UI/UX

### Phase 2 (Planned)
- 📅 Calendar integration
- 📧 Email notifications
- 📱 SMS reminders
- 📊 Advanced analytics
- 📄 PDF reports
- 🔍 Advanced search
- 📷 Patient photos

### Phase 3 (Future)
- 📱 Mobile app (React Native)
- 🌐 Multi-clinic support
- 📊 Business intelligence
- 🤖 AI-powered diagnostics
- 🔗 Insurance integration
- 💳 Payment gateways

---

**Made with ❤️ for healthcare professionals in Sudan**

**NICOTINE Clinic** - Professional Medical Management Made Simple
