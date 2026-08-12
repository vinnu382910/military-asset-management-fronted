# Kristallball Military Asset Management Frontend

Enterprise-grade React + Vite frontend for the Kristallball Military Asset Management System.

## Stack
- React 18 & Vite
- Tailwind CSS
- React Router DOM v6
- Axios API Client
- Lucide React Icons

## Features
- **Clean Enterprise Light Theme**: High contrast readability, responsive desktop/tablet/mobile design.
- **Dynamic Inventory Verification Engine**: Computes Opening balance, Purchases, Transfers In, Transfers Out, Net Movement, Assigned, Expended, and Closing balance.
- **Granular RBAC Navigation & Guarding**: Role-based access control for Admin, Base Commander, and Logistics Officer.
- **Interactive Modals & Filters**: Net Movement breakdown modal, Base selector, Equipment Type filter, and Date range query filters.

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure backend API URL in `.env`:
   ```env
   VITE_API_BASE_URL=https://military-asset-management-backend-p69f.onrender.com
   ```

3. Run development server:
   ```bash
   npm run dev
   ```

4. Build production bundle:
   ```bash
   npm run build
   ```
