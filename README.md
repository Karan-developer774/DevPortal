# Karan Software Solutions — Company Management Portal

A full-stack, role-based company management portal built with **Next.js 14 App Router**, **Supabase**, and **Tailwind CSS**.

---

## 🚀 Live Demo

> **Live URL:** [Add after deployment]  
> **GitHub:** [Add your repo URL]

---

## 🔐 Test Login Credentials

| Role     | Email                      | Password     |
| -------- | -------------------------- | ------------ |
| Admin    | admin@Karansoftware.com    | Password@123 |
| Employee | employee@Karansoftware.com | Password@123 |
| Client   | client@Karansoftware.com   | Password@123 |

---

## 🛠 Tech Stack

| Layer      | Technology                                      |
| ---------- | ----------------------------------------------- |
| Frontend   | Next.js 14 (App Router), React 18, TypeScript   |
| Styling    | Tailwind CSS, Custom CSS (Syne + DM Sans fonts) |
| Backend    | Next.js API Routes (Server Actions)             |
| Database   | Supabase (PostgreSQL)                           |
| Auth       | Supabase Auth (email/password)                  |
| Deployment | Vercel (frontend) + Supabase (database & auth)  |

---

## ✨ Features

### 🔑 Authentication

- Email/password login
- Role-based access control (Admin, Employee, Client)
- JWT-based sessions via Supabase Auth
- Middleware-enforced route protection

### 👑 Admin Portal

- **Dashboard**: Stats overview (projects, employees, clients, pending requests)
- **Employees**: Create/remove employees with full CRUD
- **Clients**: Manage client contacts and client companies
- **Projects**: Create projects, view all projects with status
- **Service Requests**: Approve (auto-creates project) or reject client requests
- **Employee Assignment**: Assign/unassign employees to projects
- **Project Status**: Update project status at any stage
- **Services**: Create/manage service offerings (activate/deactivate)
- **Messages**: Full messaging with employees and clients
- **Users**: Manage all users in one place
- **Profile**: Edit personal information

### 👷 Employee Portal

- **Dashboard**: Stats overview + recent projects list
- **Projects**: View all assigned projects, update status
- **Messages**: Message admin and assigned project clients
- **Profile**: Edit personal information
- _Cannot unassign themselves from projects_

### 👤 Client Portal

- **Dashboard**: Project & request stats
- **Projects**: View all own projects with team info
- **Request Service**: Browse services and submit requests with custom message
- **Messages**: Message admin and assigned project employees
- **Profile**: Edit personal information

### 💬 Messaging

- Simple thread-based messaging between any two users
- Admin ↔ Employee
- Admin ↔ Client
- Client ↔ Employee
- Read/unread tracking

### 🔄 Service Request Flow

```
Client requests service → Admin reviews → Admin approves → Project auto-created
```

---

## 📦 Project Structure

```
src/
├── app/
│   ├── auth/login/         # Login page
│   ├── admin/              # Admin portal (layout + pages)
│   ├── employee/           # Employee portal (layout + pages)
│   ├── client/             # Client portal (layout + pages)
│   └── api/admin/          # API routes for user management
├── components/
│   ├── admin/              # Admin-specific components
│   ├── client/             # Client-specific components
│   └── shared/             # Shared UI (Sidebar, MessagingUI, etc.)
├── lib/
│   ├── supabase/           # Supabase client & server utilities
│   └── utils.ts            # Helper functions
└── types/                  # TypeScript interfaces
supabase/
└── migrations/             # SQL schema
scripts/
└── seed.js                 # Database seeder
```

---

## 🗄️ Database Setup

### 1. Create a Supabase Project

Go to [supabase.com](https://supabase.com) and create a new project.

### 2. Run the Migration

In your Supabase SQL Editor, run the contents of:

```
supabase/migrations/001_initial_schema.sql
```

This creates all tables, RLS policies, triggers, and functions.

### 3. Get Your Keys

From your Supabase project settings → API:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (from service_role, keep secret!)

---

## ⚙️ Local Setup

### Prerequisites

- Node.js 18+
- A Supabase project

### Steps

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd Karan-software-solutions

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials

# 4. Run database migration
# Go to Supabase → SQL Editor → paste contents of supabase/migrations/001_initial_schema.sql

# 5. Seed test users
SUPABASE_URL=your_url SUPABASE_SERVICE_ROLE_KEY=your_key node scripts/seed.js

# 6. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🚀 Deployment (Vercel)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo>
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Click Deploy

### 3. Seed Production Database

```bash
SUPABASE_URL=your_url SUPABASE_SERVICE_ROLE_KEY=your_key node scripts/seed.js
```

---

## 📸 Screenshots

> Add screenshots here after deployment

- Login Page
- Admin Dashboard
- Projects Management
- Service Request Flow
- Messaging Interface
- Employee Dashboard
- Client Portal

---

## 🧑‍💻 Architecture Notes

- **Server Components** are used for all data-fetching pages (no client-side loading states needed)
- **Client Components** are used for interactive UI (modals, forms, messaging)
- **API Routes** handle privileged operations (user creation/deletion uses service role key)
- **Row Level Security** is enforced at the database level for all tables
- **Middleware** handles route protection and role-based redirects

---

## 📄 License

Built as a company assignment project. All rights reserved.
