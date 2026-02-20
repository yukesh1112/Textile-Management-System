# Textile Management System

> **A full-stack enterprise-grade web application for managing a textile retail business — covering inventory, purchases, sales, payments, customers, suppliers, and analytics.**

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Key Features](#2-key-features)
3. [Technology Stack](#3-technology-stack)
4. [System Architecture](#4-system-architecture)
5. [Database Design](#5-database-design)
6. [API Reference](#6-api-reference)
7. [Module Documentation](#7-module-documentation)
8. [Installation & Setup](#8-installation--setup)
9. [Running the Application](#9-running-the-application)
10. [Default Credentials](#10-default-credentials)
11. [Project Structure](#11-project-structure)
12. [Future Enhancements](#12-future-enhancements)

---

## 1. Project Overview

The **Textile Management System (TMS)** is a comprehensive business management platform designed for textile retailers and distributors. It provides a seamless interface for day-to-day business operations — from managing fabric inventory and tracking supplier purchases to generating GST-inclusive customer invoices and downloading analytical reports in Excel format.

The system is split into two parts:

- **E-Commerce Frontend** — A customer-facing store where products can be browsed, added to a cart, and purchased online.
- **Admin Panel** — A password-protected back-office suite for managing all business operations with real-time data and visual analytics.

### Business Problem Solved

| Pain Point | Solution |
|---|---|
| Manual stock tracking on paper | Digital inventory with low-stock alerts |
| No visibility into sales trends | Dashboard charts with daily/monthly analytics |
| Fragmented billing process | Integrated GST POS billing with PDF invoice |
| No purchase order history | Full purchase management with status tracking |
| Untracked customer payments | Payment recording against sales with balance tracking |
| Data locked in spreadsheets | One-click Excel report export for all modules |

---

## 2. Key Features

### E-Commerce (Customer-Facing)
- 🛍️ Product catalogue with category filters and live search
- 🛒 Persistent shopping cart with quantity management
- 💳 Online checkout with order creation
- 📦 Low-stock badge indicators on product cards
- 📱 Fully responsive design

### Admin Panel
- 🔐 JWT-based role authentication (Admin access only)
- 📊 **Dashboard** — KPI cards + 4 analytical charts
- 📦 **Inventory Manager** — Full CRUD, edit, color/size variants, Excel export
- 🧾 **Billing (POS)** — GST-inclusive point-of-sale with PDF invoice generation
- 🏭 **Purchase Manager** — Create purchase orders, link to suppliers, update status
- 💰 **Sales Manager** — View all sales, monthly summary, detail modal, Excel export
- 💳 **Payment Manager** — Record incoming/outgoing payments, track pending balances
- 👥 **Customer Manager** — CRUD for customers, purchase history per customer
- 🤝 **Supplier Manager** — CRUD for suppliers, purchase history per supplier
- 📋 **Reports** — 4 report types (Sales, Stock, Payments, Purchases) with Excel download

---

## 3. Technology Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18.x | UI component framework |
| Vite | 7.x | Build tool and dev server |
| React Router DOM | 6.x | Client-side routing |
| Tailwind CSS | 3.x | Utility-first styling |
| Axios | 1.x | HTTP client for API calls |
| Recharts | 2.x | Dashboard charts and analytics |
| xlsx (SheetJS) | 0.18.x | Excel file generation |
| jsPDF + html2canvas | Latest | PDF invoice generation |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | 18+ | Server runtime |
| Express.js | 4.x | RESTful API framework |
| Sequelize ORM | 6.x | Database abstraction layer |
| MySQL2 | 3.x | Relational database driver |
| bcryptjs | 2.x | Password hashing |
| jsonwebtoken | 9.x | JWT authentication |
| dotenv | 16.x | Environment variable management |
| cors | 2.x | Cross-Origin Resource Sharing |
| nodemon | 3.x | Auto-restart dev server |

### Database
| Technology | Purpose |
|---|---|
| MySQL 8.x | Primary relational database |

---

## 4. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (React + Vite)                     │
│                         Port: 5173                               │
│  ┌───────────────┐  ┌────────────────┐  ┌──────────────────┐   │
│  │  E-Commerce   │  │   Admin Panel  │  │  Context / Auth  │   │
│  │  (Home, Cart) │  │  (9 Modules)   │  │  (JWT Token)     │   │
│  └───────────────┘  └────────────────┘  └──────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │  HTTP/REST (Axios)
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     SERVER (Express.js)                          │
│                         Port: 5000                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   API Routes Layer                        │   │
│  │  /api/auth  /api/products  /api/categories  /api/sales   │   │
│  │  /api/purchases  /api/payments  /api/suppliers           │   │
│  │  /api/customers  /api/reports                            │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                  Controllers Layer                        │   │
│  │  Business logic, validation, error handling              │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                  Sequelize ORM Layer                      │   │
│  │  Models, Associations, Transactions                      │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │  SQL Queries
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                        MySQL Database                            │
│  Tables: Users, Products, Categories, Suppliers, Customers,     │
│          Purchases, PurchaseItems, Sales, SaleItems, Payments   │
└─────────────────────────────────────────────────────────────────┘
```

### Request-Response Flow

```
User Action → React Component → Axios API Call
→ Express Route → Controller → Sequelize Query
→ MySQL DB → Response JSON → React State Update → UI Re-render
```

---

## 5. Database Design

### Entity Relationship Diagram (ERD)

```
┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
│   Category   │       │     Product      │       │  PurchaseItem│
│─────────────-│1     N│──────────────────│1     N│──────────────│
│ id (PK)      ├───────┤ id (PK)          ├───────┤ id (PK)      │
│ name         │       │ name             │       │ purchaseId   │
└──────────────┘       │ sku (UNIQUE)     │       │ productId    │
                       │ description      │       │ quantity     │
                       │ color            │       │ costPrice    │
                       │ size             │       └──────┬───────┘
                       │ costPrice        │              │N
                       │ sellingPrice     │              │
                       │ stockQuantity    │        ┌─────┴────────┐
                       │ lowStockThreshold│       1│   Purchase   │
                       │ imageUrl         │        │──────────────│
                       │ categoryId (FK)  │        │ id (PK)      │
                       └────────┬─────────┘        │ supplierId   │
                                │1                 │ totalAmount  │
                                │                  │ status       │
                          ┌─────┴────────┐         │ date         │
                         N│  SaleItem    │         └──────┬───────┘
                          │──────────────│                │N
                          │ id (PK)      │                │
                          │ saleId       │          ┌─────┴────────┐
                          │ productId    │         1│   Supplier   │
                          │ quantity     │          │──────────────│
                          │ sellingPrice │          │ id (PK)      │
                          └──────┬───────┘          │ name         │
                                 │N                 │ contact      │
                                 │                  │ email        │
                           ┌─────┴────────┐         │ address      │
                          1│     Sale     │         └──────────────┘
                           │──────────────│
                           │ id (PK)      │    ┌──────────────────┐
                           │ customerId   │    │     Payment      │
                           │ totalAmount  │    │──────────────────│
                           │ status       │    │ id (PK)          │
                           │ paymentStatus│    │ referenceId      │
                           │ date         │    │ referenceType    │
                           └──────┬───────┘    │ amount           │
                                  │N           │ paymentDate      │
                                  │            │ method           │
                            ┌─────┴────────┐   │ remarks          │
                           1│   Customer   │   └──────────────────┘
                            │──────────────│
                            │ id (PK)      │   ┌──────────────────┐
                            │ name         │   │      User        │
                            │ contact      │   │──────────────────│
                            │ email        │   │ id (PK)          │
                            │ address      │   │ name             │
                            └──────────────┘   │ email (UNIQUE)   │
                                               │ password (hash)  │
                                               │ role             │
                                               └──────────────────┘
```

### Table Definitions

#### `Products`
| Column | Type | Constraints | Description |
|---|---|---|---|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| name | VARCHAR(255) | NOT NULL | Product name |
| sku | VARCHAR(255) | UNIQUE | Stock Keeping Unit |
| description | TEXT | — | Product details |
| color | VARCHAR(255) | — | Color variant |
| size | VARCHAR(255) | — | Size variant |
| costPrice | DECIMAL(10,2) | NOT NULL | Purchase cost |
| sellingPrice | DECIMAL(10,2) | NOT NULL | Retail price |
| stockQuantity | INTEGER | DEFAULT 0 | Current stock |
| lowStockThreshold | INTEGER | DEFAULT 10 | Alert level |
| imageUrl | VARCHAR(255) | — | Product image URL |
| categoryId | INTEGER | FOREIGN KEY | Links to Category |

#### `Sales`
| Column | Type | Constraints | Description |
|---|---|---|---|
| id | INTEGER | PRIMARY KEY | Unique identifier |
| customerId | INTEGER | FOREIGN KEY | Links to Customer |
| totalAmount | DECIMAL(10,2) | NOT NULL | Total sale value |
| status | ENUM | pending/completed/cancelled | Sale status |
| paymentStatus | ENUM | paid/partial/pending | Payment tracking |
| date | DATE | DEFAULT NOW | Transaction date |

#### `Purchases`
| Column | Type | Constraints | Description |
|---|---|---|---|
| id | INTEGER | PRIMARY KEY | Unique identifier |
| supplierId | INTEGER | FOREIGN KEY | Links to Supplier |
| totalAmount | DECIMAL(10,2) | NOT NULL | Total purchase value |
| status | ENUM | pending/completed/cancelled | Order status |
| date | DATE | DEFAULT NOW | Order date |

#### `Payments`
| Column | Type | Constraints | Description |
|---|---|---|---|
| id | INTEGER | PRIMARY KEY | Unique identifier |
| referenceId | INTEGER | — | Sale or Purchase ID |
| referenceType | ENUM | sale/purchase | Payment direction |
| amount | DECIMAL(10,2) | NOT NULL | Amount paid |
| paymentDate | DATE | DEFAULT NOW | Date of payment |
| method | ENUM | cash/card/upi/bank_transfer | Payment method |
| remarks | TEXT | — | Optional notes |

---

## 6. API Reference

**Base URL:** `http://localhost:5000/api`

All endpoints that return data respond with JSON. POST/PUT body should be `Content-Type: application/json`.

---

### Authentication

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Login and receive JWT token | No |

**POST `/auth/login` — Request Body:**
```json
{
  "email": "admin@textile.com",
  "password": "admin123"
}
```
**Response:**
```json
{
  "token": "<jwt_token>",
  "user": { "id": 1, "name": "Admin", "email": "admin@textile.com", "role": "admin" }
}
```

---

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/products` | Get all products (with category) |
| GET | `/products/:id` | Get product by ID |
| POST | `/products` | Create new product |
| PUT | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product |

**POST `/products` — Request Body:**
```json
{
  "name": "Premium Cotton Fabric",
  "sku": "FAB-001",
  "categoryId": 1,
  "description": "100% Organic Cotton",
  "costPrice": 200,
  "sellingPrice": 350,
  "stockQuantity": 500,
  "lowStockThreshold": 50,
  "imageUrl": "https://..."
}
```

---

### Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories` | Get all categories |
| POST | `/categories` | Create category |
| DELETE | `/categories/:id` | Delete category |

---

### Suppliers

| Method | Endpoint | Description |
|---|---|---|
| GET | `/suppliers` | Get all suppliers |
| POST | `/suppliers` | Create supplier |
| DELETE | `/suppliers/:id` | Delete supplier |

**POST `/suppliers` — Request Body:**
```json
{
  "name": "ABC Textiles Pvt Ltd",
  "contact": "9876543210",
  "email": "abc@textiles.com",
  "address": "Surat, Gujarat"
}
```

---

### Customers

| Method | Endpoint | Description |
|---|---|---|
| GET | `/customers` | Get all customers |
| POST | `/customers` | Create customer |
| DELETE | `/customers/:id` | Delete customer |

---

### Purchases

| Method | Endpoint | Description |
|---|---|---|
| GET | `/purchases` | Get all purchases (with supplier & items) |
| GET | `/purchases/:id` | Get purchase by ID |
| POST | `/purchases` | Create purchase order |
| PUT | `/purchases/:id/status` | Update purchase status |
| DELETE | `/purchases/:id` | Delete purchase |

**POST `/purchases` — Request Body:**
```json
{
  "supplierId": 1,
  "totalAmount": 7000,
  "status": "pending",
  "items": [
    { "productId": 1, "quantity": 20, "costPrice": 200 },
    { "productId": 2, "quantity": 10, "costPrice": 300 }
  ]
}
```
> **Note:** When status is changed to `"completed"`, stock quantities for all items are automatically incremented in the database.

---

### Sales

| Method | Endpoint | Description |
|---|---|---|
| GET | `/sales` | Get all sales (with customer & items) |
| GET | `/sales/:id` | Get sale by ID |
| POST | `/sales` | Create new sale |
| DELETE | `/sales/:id` | Delete sale |

**POST `/sales` — Request Body:**
```json
{
  "customerId": 1,
  "totalAmount": 2500,
  "status": "completed",
  "items": [
    { "productId": 2, "quantity": 1, "sellingPrice": 1800 },
    { "productId": 3, "quantity": 1, "sellingPrice": 700 }
  ]
}
```
> **Note:** Creating a sale with status `"completed"` automatically deducts stock quantities using a Sequelize transaction.

---

### Payments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/payments` | Get all payments |
| POST | `/payments` | Record a new payment |
| DELETE | `/payments/:id` | Delete payment |

**POST `/payments` — Request Body:**
```json
{
  "referenceId": 3,
  "referenceType": "sale",
  "amount": 2500,
  "method": "upi",
  "remarks": "Full payment via GPay"
}
```

---

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/reports/sales` | Sales summary (date filter: `?start=&end=`) |
| GET | `/reports/stock` | Current stock levels and value |
| GET | `/reports/payments` | Payment summary by method |
| GET | `/reports/purchases` | Purchase summary by supplier |

**GET `/reports/sales?start=2026-01-01&end=2026-01-31`** — Response:
```json
[
  {
    "date": "2026-01-15",
    "totalSales": 3,
    "totalRevenue": "7500.00"
  }
]
```

---

## 7. Module Documentation

### 7.1 Admin Dashboard

The dashboard provides a real-time business overview through:

**KPI Cards:**
- Total Products in inventory
- Low Stock items count (below threshold)
- Total Sales revenue (all time)
- Total Purchases cost (all time)
- Total Customers registered
- Pending Purchase Orders count

**Charts (powered by Recharts):**
| Chart | Type | Data |
|---|---|---|
| Daily Sales Trend | Line Chart | Revenue per day (last 30 days) |
| Top Products by Revenue | Horizontal Bar | Top 5 best-selling products |
| Stock Value by Product | Bar Chart | Cost value per product in stock |
| Category Distribution | Pie Chart | Product count per category |

---

### 7.2 Inventory Manager

Manages the product catalogue with full CRUD operations.

**Features:**
- Add products with name, SKU, category, description, color, size, cost price, selling price, stock quantity, low-stock threshold, and image URL
- Edit existing products with inline form pre-population
- Delete products
- Search products by name or SKU
- Filter by category
- Stock statistics bar: Total Stock Value | Low Stock Count | Out of Stock Count
- Export full inventory to Excel (.xlsx)

**Business Logic:**
- Stock is automatically updated when sales are created or purchase orders are marked as completed
- Low-stock threshold triggers visual indicators in the inventory list

---

### 7.3 Billing (Point of Sale)

A real-time POS terminal for in-store sales.

**Features:**
- Select customer from dropdown (or walk-in)
- Add multiple products with quantity input
- Auto-calculation of subtotal, 18% GST, and grand total
- Generate professional PDF invoice on sale creation
- Invoice includes: company name, date, itemized product list, GST breakdown, and total

---

### 7.4 Purchase Manager

Manages supplier purchase orders.

**Features:**
- Create purchase orders: select supplier, add multiple product line items with quantities and cost prices
- View all purchase orders with supplier name, date, total, and status
- Update status: `Pending → Completed` (auto-increments product stock)
- Delete purchase orders

---

### 7.5 Sales Manager

Complete sales history and analysis.

**Features:**
- Tabular view of all sales with customer, date, amount, and payment status
- Search by customer name
- Filter by payment status (paid/partial/pending)
- Monthly summary table (total sales and revenue by month)
- Detail modal: view full itemized sale with products and quantities
- Export all sales to Excel

---

### 7.6 Payment Manager

Tracks all financial transactions.

**Features:**
- Record payments for sales (incoming) and purchases (outgoing)
- Select payment method: Cash, Card, UPI, Bank Transfer
- View all pending amounts for unpaid/partial sales
- View all outstanding amounts for pending purchases
- Separate tables for incoming and outgoing payments
- Export payment report to Excel

---

### 7.7 Customer Manager

Customer relationship management module.

**Features:**
- Add customers with name, contact, email, and address
- View all customers in a searchable table
- View per-customer sales history (in modal)
- Total spent per customer displayed
- Delete customers

---

### 7.8 Supplier Manager

Supplier relationship management module.

**Features:**
- Add suppliers with name, contact, email, and address
- View all suppliers as cards with contact info
- View per-supplier purchase history (in modal)
- Total purchased from each supplier displayed
- Delete suppliers

---

### 7.9 Reports Manager

Centralized reporting hub with Excel download.

| Report | Contents | Filter |
|---|---|---|
| Sales Report | Date, orders count, revenue | Date range |
| Stock Report | SKU, product, category, stock qty, stock value | — |
| Payment Report | Method, transaction count, total paid | Date range |
| Purchase Report | Supplier, orders count, total cost | — |

All reports download as `.xlsx` files compatible with Microsoft Excel and Google Sheets.

---

## 8. Installation & Setup

### Prerequisites

Ensure the following are installed on your system:

| Requirement | Version |
|---|---|
| Node.js | v18.0.0 or higher |
| npm | v9.0.0 or higher |
| MySQL Server | v8.0 or higher |

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/yourusername/textile-management-system.git
cd textile-management-system
```

---

### Step 2 — Configure the Database

1. Open MySQL and create a new database:
```sql
CREATE DATABASE textile_db;
```

2. Create the `.env` file inside the `server/` directory:
```bash
cd server
```

Create `server/.env` with the following content:
```env
DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=textile_db
DB_PORT=3306
JWT_SECRET=your_super_secret_key_here
PORT=5000
```

---

### Step 3 — Install Server Dependencies

```bash
cd server
npm install
```

---

### Step 4 — Install Client Dependencies

```bash
cd ../client
npm install
```

---

### Step 5 — Seed the Database

Populate the database with sample data (products, categories, suppliers, customers, and admin user):

```bash
cd ../server
node scripts/seed.js
```

Expected output:
```
✅ Database seeded successfully with clothing images!
```

---

## 9. Running the Application

You need to run both the backend server and frontend client simultaneously in separate terminal windows.

### Terminal 1 — Start the Backend Server

```bash
cd server
npm run dev
```

Expected output:
```
[nodemon] starting node index.js
Database connected and synced
Server running on port 5000
```

### Terminal 2 — Start the Frontend Client

```bash
cd client
npm run dev
```

Expected output:
```
VITE v7.x.x  ready in xxxx ms
➜  Local:   http://localhost:5173/
```

### Access the Application

| URL | Description |
|---|---|
| `http://localhost:5173` | E-Commerce Store (public) |
| `http://localhost:5173/login` | Admin Login |
| `http://localhost:5173/admin` | Admin Dashboard |
| `http://localhost:5000/api` | REST API base |

---

## 10. Default Credentials

After running the seed script, use these credentials to log in as admin:

```
Email    : admin@textile.com
Password : admin123
```

> ⚠️ **Important:** Change the password in production by updating the seed script and re-hashing with bcrypt.

---

## 11. Project Structure

```
textile-management-system/
│
├── client/                          # React Frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx           # Top navigation with admin sub-nav
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      # JWT auth state management
│   │   │   └── CartContext.jsx      # Shopping cart state management
│   │   ├── pages/
│   │   │   ├── Home.jsx             # E-commerce product listing
│   │   │   ├── Cart.jsx             # Shopping cart & checkout
│   │   │   ├── Login.jsx            # Admin login (split-screen UI)
│   │   │   ├── OrderSuccess.jsx     # Post-order confirmation
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx    # KPIs + 4 charts
│   │   │       ├── InventoryManager.jsx  # Product CRUD + export
│   │   │       ├── Billing.jsx           # POS + PDF invoice
│   │   │       ├── PurchaseManager.jsx   # Purchase orders
│   │   │       ├── SalesManager.jsx      # Sales history + export
│   │   │       ├── PaymentManager.jsx    # Payment tracking
│   │   │       ├── CustomerManager.jsx   # Customer CRM
│   │   │       ├── SupplierManager.jsx   # Supplier CRM
│   │   │       └── ReportsManager.jsx    # Reports + Excel download
│   │   ├── App.jsx                  # Route definitions
│   │   ├── main.jsx                 # React entry point
│   │   └── index.css                # Tailwind base styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                          # Node.js + Express Backend
│   ├── config/
│   │   └── db.js                    # Sequelize MySQL connection
│   ├── controllers/
│   │   ├── authController.js        # Login, register logic
│   │   ├── productController.js     # Product CRUD
│   │   ├── categoryController.js    # Category management
│   │   ├── supplierController.js    # Supplier management
│   │   ├── customerController.js    # Customer management
│   │   ├── purchaseController.js    # Purchase orders + stock
│   │   ├── saleController.js        # Sales + stock deduction
│   │   ├── paymentController.js     # Payment recording
│   │   └── reportsController.js     # Analytics queries
│   ├── models/
│   │   ├── index.js                 # Model associations
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Category.js
│   │   ├── Supplier.js
│   │   ├── Customer.js
│   │   ├── Purchase.js
│   │   ├── PurchaseItem.js
│   │   ├── Sale.js
│   │   ├── SaleItem.js
│   │   └── Payment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── productRoutes.js
│   │   ├── supplierRoutes.js
│   │   ├── customerRoutes.js
│   │   ├── purchaseRoutes.js
│   │   ├── saleRoutes.js
│   │   ├── paymentRoutes.js
│   │   └── reportsRoutes.js
│   ├── scripts/
│   │   ├── seed.js                  # Database seeder
│   │   └── seedAdmin.js             # Admin-only seeder
│   ├── index.js                     # Express app entry point
│   ├── .env                         # Environment variables
│   └── package.json
│
└── README.md                        # This documentation
```

---

## 12. Future Enhancements

The following features are planned for future releases:

| Feature | Priority | Description |
|---|---|---|
| **Role-based Access** | High | Separate roles: Admin, Manager, Cashier |
| **Barcode Scanner** | High | Scan products at billing counter |
| **Email Notifications** | Medium | Auto-email invoices to customers |
| **GST Filing Reports** | Medium | GSTR-1 and GSTR-3B compatible export |
| **Multi-branch Support** | Medium | Manage multiple store locations |
| **WhatsApp Integration** | Medium | Send invoices via WhatsApp Business API |
| **Mobile App** | Low | React Native companion app |
| **Dark Mode** | Low | System-level dark theme toggle |
| **Product Variants** | Low | Multiple sizes/colors per SKU |
| **Staff Management** | Low | Employee attendance and payroll |

---

## License

This project is developed as part of a full-stack portfolio and interview submission.

**Author:** Evai  
**Date:** February 2026  
**Version:** 1.0.0

---

*Built with ❤️ using React, Node.js, Express, Sequelize, and MySQL*
