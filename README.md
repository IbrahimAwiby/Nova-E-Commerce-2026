<div align="center">
 **A full-stack e-commerce application** with a modern UI, complete admin panel, JWT authentication, Stripe payments, and a comprehensive REST API.
 
<br/>
[🚀 Getting Started](#-getting-started) · [📡 API Docs](#-api-documentation) · [🛡️ Admin Panel](#-admin-panel) · [🚢 Deployment](#-deployment)
 
</div>
---
 
## 📋 Table of Contents
 
- [🛠 Tech Stack](#-tech-stack)
- [✨ Features](#-features)
- [📁 Project Structure](#-project-structure)
- [🚀 Getting Started](#-getting-started)
- [🔧 Environment Variables](#-environment-variables)
- [📡 API Documentation](#-api-documentation)
- [🎨 Theme System](#-theme-system)
- [🔒 Security Features](#-security-features)
- [📱 Responsive Design](#-responsive-design)
- [🚢 Deployment](#-deployment)
---
 
## 🛠 Tech Stack
 
<table>
<tr>
<td valign="top" width="50%">
### 🎨 Frontend
 
| Technology | Purpose |
|------------|---------|
| React 18 + TypeScript | UI Framework |
| Vite | Build Tooling |
| Tailwind CSS | Styling |
| Shadcn/ui | Component Library |
| React Router v6 | Routing |
| TanStack Query | Data Fetching |
| Recharts | Analytics Charts |
| Stripe Elements | Payments UI |
| Axios | HTTP Client |
| Lucide React | Icons |
| Sonner | Toast Notifications |
 
</td>
<td valign="top" width="50%">
### ⚙️ Backend
 
| Technology | Purpose |
|------------|---------|
| Node.js + Express | Server Framework |
| TypeScript | Type Safety |
| MongoDB + Mongoose | Database & ODM |
| JWT (Access + Refresh) | Authentication |
| Bcrypt | Password Hashing |
| Cloudinary | Image Uploads |
| Multer | File Handling |
| Stripe | Payment Processing |
| Nodemailer (Brevo) | Email Service |
| Zod | Validation |
| Helmet + CORS + Rate Limiting | Security |
 
</td>
</tr>
</table>
---
 
## ✨ Features
 
<details>
<summary><b>🏠 Public Pages</b></summary>
<br/>
- **Home** — Hero section, featured products, categories, testimonials, CTA
- **Products** — Filterable product grid with search, sort & pagination
- **Product Detail** — Image gallery, reviews, related products, add to cart
- **Categories** — Category grid with images
- **Category Detail** — Products filtered by category
- **About** — Company info, team, values
- **Contact** — Contact form with email notifications
- **Login / Register** — Authentication with password strength meter
</details>
<details>
<summary><b>👤 User Features</b></summary>
<br/>
- **Profile Management** — Update name, phone, avatar
- **Address Management** — Add, edit, delete addresses
- **Shopping Cart** — Add, update quantity, remove items
- **Wishlist** — Save products for later
- **Checkout** — Cash on delivery or Stripe card payment
- **Orders** — View order history with status tracking
- **Order Detail** — Complete order information
- **Reviews** — Write and read product reviews
</details>
<details>
<summary><b>🔐 Authentication</b></summary>
<br/>
- JWT access tokens **(15 min)** + refresh tokens **(7 days)**
- HTTP-only cookies for refresh tokens
- Email verification
- Password reset flow
- Role-based authorization **(User / Admin)**
- Protected routes
</details>
<details>
<summary><b>🛡️ Admin Panel</b></summary>
<br/>
- **Dashboard** — Stats cards, revenue chart, recent orders, top products
- **Products** — Full CRUD with image upload (max 5 images)
- **Categories** — Full CRUD with image upload
- **Orders** — View all orders, update status
- **Users** — View users, block/unblock, delete
- **Messages** — View contact messages, reply
- **Analytics** — Sales charts, revenue data
</details>
<details>
<summary><b>🎨 UI / UX Features</b></summary>
<br/>
- 🌙 Light / Dark theme with system preference detection
- 📱 Responsive design — Mobile-first approach
- ⬆️ Back to top button on all pages
- 🔄 Auto scroll to top on route change
- 💀 Loading skeletons for better UX
- ⚠️ Confirmation dialogs for destructive actions
- 🔔 Toast notifications for all actions
- 🔑 Password strength meter on registration
</details>
---
 
## 📁 Project Structure
 
```
project/
├── client/                          # Frontend (React + Vite)
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/                  # Static assets (images)
│   │   ├── components/              # Reusable components
│   │   │   ├── ui/                  # Shadcn/ui components
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ThemeToggle.tsx
│   │   │   ├── ThemeProvider.tsx
│   │   │   ├── ScrollToTop.tsx
│   │   │   └── BackToTop.tsx
│   │   ├── context/                 # React contexts
│   │   │   └── AuthContext.tsx
│   │   ├── hooks/                   # Custom hooks
│   │   │   ├── useCart.ts
│   │   │   ├── useWishlist.ts
│   │   │   └── usePayment.ts
│   │   ├── lib/                     # Utilities
│   │   │   ├── api.ts
│   │   │   ├── utils.ts
│   │   │   └── image.ts
│   │   ├── pages/                   # Page components
│   │   │   ├── Home.tsx
│   │   │   ├── Products.tsx
│   │   │   ├── ProductDetail.tsx
│   │   │   ├── Categories.tsx
│   │   │   ├── CategoryDetail.tsx
│   │   │   ├── Cart.tsx
│   │   │   ├── Checkout.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── About.tsx
│   │   │   ├── Contact.tsx
│   │   │   ├── Account.tsx
│   │   │   ├── Orders.tsx
│   │   │   ├── OrderDetail.tsx
│   │   │   ├── Wishlist.tsx
│   │   │   ├── NotFound.tsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.tsx
│   │   │       ├── AdminProducts.tsx
│   │   │       ├── AdminCategories.tsx
│   │   │       ├── AdminOrders.tsx
│   │   │       ├── AdminUsers.tsx
│   │   │       ├── AdminContacts.tsx
│   │   │       └── AdminAnalytics.tsx
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── .env
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── server/                          # Backend (Express + TypeScript)
    ├── src/
    │   ├── config/
    │   │   ├── config.ts
    │   │   ├── database.ts
    │   │   ├── logger.ts
    │   │   └── cloudinary.ts
    │   ├── common/
    │   │   ├── errors/
    │   │   │   └── AppError.ts
    │   │   └── utils/
    │   │       ├── ApiResponse.ts
    │   │       ├── asyncHandler.ts
    │   │       └── generateToken.ts
    │   ├── middlewares/
    │   │   ├── authMiddleware.ts
    │   │   ├── errorHandler.ts
    │   │   └── validateMiddleware.ts
    │   ├── models/
    │   │   ├── User.ts
    │   │   ├── Product.ts
    │   │   ├── Category.ts
    │   │   ├── Cart.ts
    │   │   ├── Order.ts
    │   │   ├── Review.ts
    │   │   ├── Wishlist.ts
    │   │   └── Contact.ts
    │   ├── controllers/
    │   │   ├── authController.ts
    │   │   ├── userController.ts
    │   │   ├── productController.ts
    │   │   ├── categoryController.ts
    │   │   ├── cartController.ts
    │   │   ├── orderController.ts
    │   │   ├── reviewController.ts
    │   │   ├── paymentController.ts
    │   │   ├── adminController.ts
    │   │   ├── contactController.ts
    │   │   ├── wishlistController.ts
    │   │   └── uploadController.ts
    │   ├── routes/
    │   │   ├── authRoutes.ts
    │   │   ├── userRoutes.ts
    │   │   ├── productRoutes.ts
    │   │   ├── categoryRoutes.ts
    │   │   ├── cartRoutes.ts
    │   │   ├── orderRoutes.ts
    │   │   ├── reviewRoutes.ts
    │   │   ├── paymentRoutes.ts
    │   │   ├── adminRoutes.ts
    │   │   ├── wishlistRoutes.ts
    │   │   └── contactRoutes.ts
    │   ├── seeds/
    │   │   ├── seeder.ts
    │   │   └── orderSeed.ts
    │   └── app.ts
    ├── .env
    ├── package.json
    └── tsconfig.json
```
 
---
 
## 🚀 Getting Started
 
### Prerequisites
 
Before you begin, make sure you have the following:
 
- ![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
- ![MongoDB](https://img.shields.io/badge/MongoDB-Local_or_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
- A [Cloudinary](https://cloudinary.com/) account — for image uploads
- A [Stripe](https://stripe.com/) account — for payments
- A [Brevo/Sendinblue](https://www.brevo.com/) account — for emails
### Installation
 
**1. Clone the repository**
 
```bash
git clone <repository-url>
cd project
```
 
**2. Install backend dependencies**
 
```bash
cd server
npm install
```
 
**3. Install frontend dependencies**
 
```bash
cd ../client
npm install
```
 
**4. Set up environment variables**
 
```bash
# Server
cp server/.env.example server/.env
# Edit server/.env with your values
 
# Client
cp client/.env.example client/.env
# Edit client/.env with your values
```
 
**5. Seed the database**
 
```bash
cd server
npm run seed          # Seed users, products, categories
npm run seed:orders   # Seed sample orders (optional)
```
 
**6. Start development servers**
 
```bash
# Terminal 1 — Backend
cd server
npm run dev           # Runs on http://localhost:5000
 
# Terminal 2 — Frontend
cd client
npm run dev           # Runs on http://localhost:8080
```
 
---
 
## 🔧 Environment Variables
 
### Server `server/.env`
 
```env
# Node Environment
NODE_ENV=development
PORT=5000
 
# MongoDB
MONGODB_URI=mongodb://localhost:27017/ecommerce
 
# JWT Secrets (use strong random strings in production)
JWT_ACCESS_SECRET=your-access-secret-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-min-32-chars
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
 
# Cloudinary (Image Uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
 
# Stripe (Payments)
STRIPE_SECRET_KEY=sk_test_your_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
 
# SMTP — Brevo/Sendinblue (Emails)
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SENDER_EMAIL=your-email@gmail.com
 
# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:8080
```
 
### Client `client/.env`
 
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
```
 
---
 
## 📡 API Documentation
 
**Base URL:** `http://localhost:5000/api/v1`
 
<details>
<summary><b>🔐 Authentication</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/auth/register` | Register user | ❌ |
| `POST` | `/auth/login` | Login user | ❌ |
| `POST` | `/auth/logout` | Logout user | ✅ |
| `POST` | `/auth/refresh-token` | Refresh access token | ❌ |
| `GET` | `/auth/me` | Get current user | ✅ |
| `PUT` | `/auth/profile` | Update profile | ✅ |
| `PUT` | `/auth/change-password` | Change password | ✅ |
 
</details>
<details>
<summary><b>📦 Products</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/products` | Get all products (paginated) | ❌ |
| `GET` | `/products/:id` | Get single product | ❌ |
| `GET` | `/products/featured` | Get featured products | ❌ |
| `POST` | `/products` | Create product | 🛡️ Admin |
| `PUT` | `/products/:id` | Update product | 🛡️ Admin |
| `DELETE` | `/products/:id` | Delete product | 🛡️ Admin |
| `POST` | `/products/:id/images` | Upload images (max 5) | 🛡️ Admin |
| `DELETE` | `/products/:id/images/:imageId` | Delete image | 🛡️ Admin |
 
</details>
<details>
<summary><b>🗂️ Categories</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/categories` | Get all categories | ❌ |
| `GET` | `/categories/:id` | Get category by ID | ❌ |
| `GET` | `/categories/slug/:slug` | Get category by slug | ❌ |
| `POST` | `/categories` | Create category | 🛡️ Admin |
| `PUT` | `/categories/:id` | Update category | 🛡️ Admin |
| `DELETE` | `/categories/:id` | Delete category | 🛡️ Admin |
| `POST` | `/categories/:id/image` | Upload image | 🛡️ Admin |
| `DELETE` | `/categories/:id/image` | Delete image | 🛡️ Admin |
 
</details>
<details>
<summary><b>🛒 Cart</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/cart` | Get user cart | ✅ |
| `POST` | `/cart/add` | Add item to cart | ✅ |
| `PUT` | `/cart/update/:productId` | Update quantity | ✅ |
| `DELETE` | `/cart/remove/:productId` | Remove item | ✅ |
| `DELETE` | `/cart/clear` | Clear cart | ✅ |
 
</details>
<details>
<summary><b>📋 Orders</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/orders` | Create order | ✅ |
| `GET` | `/orders` | Get user orders | ✅ |
| `GET` | `/orders/:id` | Get order by ID | ✅ |
| `PUT` | `/orders/:id/cancel` | Cancel order | ✅ |
| `GET` | `/orders/admin/all` | Get all orders | 🛡️ Admin |
| `PUT` | `/orders/:id/status` | Update status | 🛡️ Admin |
 
</details>
<details>
<summary><b>👤 Users</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/users/address` | Add address | ✅ |
| `GET` | `/users/addresses` | Get addresses | ✅ |
| `PUT` | `/users/address/:id` | Update address | ✅ |
| `DELETE` | `/users/address/:id` | Delete address | ✅ |
| `POST` | `/users/avatar` | Upload avatar | ✅ |
| `DELETE` | `/users/avatar` | Delete avatar | ✅ |
 
</details>
<details>
<summary><b>⭐ Reviews</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/reviews/product/:productId` | Get product reviews | ❌ |
| `POST` | `/reviews` | Create review | ✅ |
| `PUT` | `/reviews/:id` | Update review | ✅ |
| `DELETE` | `/reviews/:id` | Delete review | ✅ |
 
</details>
<details>
<summary><b>❤️ Wishlist</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/wishlist` | Get wishlist | ✅ |
| `POST` | `/wishlist/add` | Add to wishlist | ✅ |
| `DELETE` | `/wishlist/remove/:productId` | Remove from wishlist | ✅ |
 
</details>
<details>
<summary><b>✉️ Contact</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/contact` | Submit contact form | ❌ |
| `GET` | `/contact` | Get all messages | 🛡️ Admin |
| `GET` | `/contact/:id` | Get message | 🛡️ Admin |
| `POST` | `/contact/:id/reply` | Reply to message | 🛡️ Admin |
| `PATCH` | `/contact/:id/status` | Update status | 🛡️ Admin |
| `DELETE` | `/contact/:id` | Delete message | 🛡️ Admin |
 
</details>
<details>
<summary><b>💳 Payments</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/payments/create-intent` | Create payment intent | ✅ |
| `POST` | `/payments/confirm` | Confirm payment | ✅ |
| `POST` | `/payments/webhook` | Stripe webhook | ❌ |
 
</details>
<details>
<summary><b>🛡️ Admin</b></summary>
<br/>
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/admin/dashboard` | Dashboard stats | 🛡️ Admin |
| `GET` | `/admin/users` | Get all users | 🛡️ Admin |
| `PUT` | `/admin/users/:id/block` | Block/unblock user | 🛡️ Admin |
| `GET` | `/admin/analytics/sales` | Sales analytics | 🛡️ Admin |
 
</details>
### Response Format
 
**Success**
```json
{
  "success": true,
  "message": "Success message",
  "data": { }
}
```
 
**Error**
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    { "field": "email", "message": "Email is required" }
  ]
}
```
 
---
 
## 📦 Available Scripts
 
### Server
 
```bash
npm run dev          # Start development server with nodemon
npm run build        # Build TypeScript
npm run start        # Start production server
npm run seed         # Seed database with sample data
npm run seed:orders  # Seed sample orders
```
 
### Client
 
```bash
npm run dev          # Start Vite dev server
npm run build        # Build for production
npm run preview      # Preview production build
```
 
---
 
## 🎨 Theme System
 
The application uses CSS custom properties for theming, with three modes:
 
| Mode | Description |
|------|-------------|
| ☀️ Light | Clean white background with purple primary color |
| 🌙 Dark | Dark background with lighter purple accents |
| 🖥️ System | Automatically follows OS preference |
| 🔄 Toggle | Manual switch in navbar and admin panel |
 
**Key CSS Variables**
 
```css
--background       /* Page background */
--foreground       /* Text color */
--primary          /* Primary brand color */
--card             /* Card background */
--border           /* Border color */
--muted            /* Subtle background */
--destructive      /* Error/danger color */
--success          /* Success color */
--warning          /* Warning color */
```
 
---
 
## 🔒 Security Features
 
| Feature | Implementation |
|---------|----------------|
| Security Headers | Helmet.js |
| CORS | Configured with allowed origins |
| Rate Limiting | 100 requests per 15 minutes |
| NoSQL Injection | MongoDB sanitization |
| Password Hashing | bcrypt (12 rounds) |
| Auth Tokens | JWT with short-lived access tokens |
| Cookie Security | HTTP-only cookies for refresh tokens |
| Input Validation | Frontend & backend with Zod |
| File Uploads | 5MB per image limit, max 5 images |
 
---
 
## 📱 Responsive Design
 
The application is fully responsive across all devices:
 
| Breakpoint | Screen Size | Grid |
|------------|-------------|------|
| 📱 Mobile | `< 640px` | 2 columns |
| 💻 Tablet | `640px – 1024px` | 3 columns |
| 🖥️ Desktop | `> 1024px` | 4 columns |
 
**Mobile-specific features:**
- Fixed bottom checkout bar
- Expandable order summaries
- Hidden secondary columns in tables
- Sheet-based mobile navigation
---
 
## 🚢 Deployment
 
### Backend (Render / Railway / DigitalOcean)
 
1. Set all environment variables in your hosting dashboard
2. Build command: `npm run build`
3. Start command: `npm start`
4. Ensure your `MONGODB_URI` points to a production-ready cluster (e.g., MongoDB Atlas)
### Frontend (Vercel / Netlify)
 
1. Set `VITE_API_URL` to your production API URL
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Configure SPA fallback for client-side routing
---
 
## 🧪 Testing
 
```bash
# Run backend tests
cd server && npm test
 
# Run frontend tests
cd client && npm test
```
 
---
 
## 📄 License
 
This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
 
---
 
<div align="center">
### Built with ❤️ by the NOVA Team
 
**Special thanks to:**
 
[Shadcn/ui](https://ui.shadcn.com/) · [Tailwind CSS](https://tailwindcss.com/) · [Lucide Icons](https://lucide.dev/) · [Recharts](https://recharts.org/) · [Stripe](https://stripe.com/) · [Cloudinary](https://cloudinary.com/)
 
<img src="https://capsule-render.vercel.app/api?type=waving&color=6d28d9&height=100&section=footer" width="100%"/>
