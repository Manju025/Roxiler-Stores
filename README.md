# Roxiler Store Rating Platform

This project is a full-stack web application assignment from Roxiler, designed as a store rating and management platform. It consists of a Node.js/Express backend with MySQL database integration and a React frontend using Material-UI for the user interface. The application implements role-based access control with three user types: regular users, store owners, and administrators.

## Key Features:

### User Authentication & Management
- User registration (signup) and login functionality
- Password change capability
- Role-based access (users, store owners, admins)

### Store Management
- Public store listing for browsing
- Store rating system where users can submit ratings
- Admin capabilities to add and manage stores
- Store owner dashboards to view their store's performance

### Admin Panel
- Dashboard overview of system metrics
- User management (view and add users)
- Store management (view and add stores)
- Rating oversight and monitoring

### Store Owner Panel
- Personalized dashboard for store performance
- Access to ratings and reviews for their stores

### Technical Implementation
- **Backend**: RESTful API with Express.js, MySQL database, CORS support, environment configuration
- **Frontend**: React application with routing, Material-UI components, proxy setup for API communication
- **Security**: Password utilities, request validation, error handling middleware
- **Development**: Hot reloading with nodemon, testing setup with Jest/React Testing Library

The application follows a modular architecture with separate controllers, routes, middlewares, and utilities, making it maintainable and scalable for a store rating platform.

## Getting Started

### Prerequisites
- Node.js
- MySQL
- npm or yarn

### Installation

1. Clone the repository
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend:
   ```bash
   cd frontend
   npm start
   ```

The backend will run on http://localhost:5000 and the frontend on http://localhost:3000.