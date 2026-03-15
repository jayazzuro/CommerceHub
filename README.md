🚀 CommerceHub – SaaS E-commerce Management System

📌 Overview

SmartContract Admin Platform is a SaaS-based system designed to manage e-commerce stores through a multi-level admin architecture.

The platform allows a Super Admin to manage system administrators, while administrators can manage stores, products, orders, and customers.

The system also integrates blockchain smart contracts and AI analytics for advanced platform capabilities.

🏗 System Architecture

```
CommerceHub
│
├── Frontend
│   ├── admin-frontend (React + TailwindCSS)
│   └── SuperAdmin-frontend (React + TailwindCSS)
│
├── Backend (Node.js Microservices)
│   ├── API Gateway
│   ├── Auth Service
│   ├── Owner Service
│   ├── Store Service
│   ├── Product Service
│   ├── Order Service
│   ├── Customer Service
│   ├── Staff Service
│   ├── Package Service
│   └── Contract Service
│
├── AI Analysis Service
│   └── Python (Data analysis & prediction)
│
├── Blockchain
│   ├── Smart Contracts (Solidity)
│   └── Web3 Integration (MetaMask)
│
└── Infrastructure
    ├── Docker
    ├── Docker Compose
    ├── Nginx
    └── PostgreSQL
```

✨ Core Features

🔐 Authentication & Authorization

- JWT Authentication
- Role-based access control (RBAC)
- Super Admin / Admin / User permissions

🏪 Store Management

- Store creation and management
- Owner management
- Store staff management

📦 Product Management

- Product CRUD operations
- Product inventory management
- Category and store assignment

🧾 Order System

- Order creation
- Order tracking
- Payment processing integration

📊 AI Analysis

- Data analytics service
- Business insights
- Store performance analysis

⛓ Blockchain Integration

- Smart contract deployment
- Blockchain transaction tracking
- Web3 integration with MetaMask

🛠 Technologies Used

Backend

- Node.js
- Express.js
- Microservices Architecture
- RESTful API
- JWT Authentication
- Momo

Frontend

- React.js
- TailwindCSS
- Admin Dashboard

AI Service

- Python
- Data analysis modules

Blockchain

- Solidity
- Hardhat
- Web3.js

Database

- PostgreSQL

Infrastructure

- Docker
- Docker Compose
- Nginx

Tools

- Git & GitHub
- Postman
- VS Code

🚀 Run Project Locally

# Clone repository

git clone https://github.com/yourusername/CommerceHub.git

# Move to project folder

cd CommerceHub

# Start system with Docker

docker-compose up --build
