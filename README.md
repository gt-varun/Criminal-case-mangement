# Criminal Case Management System

A comprehensive system for managing criminal cases, complaints, and records.

## Features

- Create, edit, delete, and view criminal cases
- Track case details including suspects, victims, witnesses, and evidence
- Upload photos of criminals and evidence files
- Assign cases to officers
- Track case status through the entire lifecycle
- Filter and search cases
- Dashboard with statistics and recent cases
- User authentication and role-based authorization

## Tech Stack

### Frontend
- React
- React Router
- Bootstrap and React-Bootstrap
- Context API for state management
- Chart.js for data visualization
- Axios for API requests

### Backend
- Node.js
- Express
- MongoDB for database
- Mongoose for ODM
- JWT for authentication
- Multer for file uploads
- bcrypt for password hashing

## Installation

### Prerequisites
- Node.js
- MongoDB

### Setup

1. Clone the repository
```
git clone <repository-url>
cd criminal-case-management
```

2. Install backend dependencies
```
cd server
npm install
```

3. Install frontend dependencies
```
cd ../client
npm install
```

4. Create a .env file in the server directory with the following variables:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/criminal-cases-db
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=30d
```

5. Create an uploads folder in the server directory
```
cd ../server
mkdir uploads
```

## Running the Application

1. Start the backend server
```
cd server
npm run dev
```

2. Start the frontend development server
```
cd ../client
npm start
```

3. Access the application at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login a user
- `GET /api/auth/me` - Get the current user

### Cases
- `GET /api/cases` - Get all cases
- `GET /api/cases/:id` - Get a single case
- `POST /api/cases` - Create a new case
- `PUT /api/cases/:id` - Update a case
- `DELETE /api/cases/:id` - Delete a case
- `POST /api/cases/:id/upload` - Upload files for a case

## User Roles

- **Admin**: Can perform all operations including deleting cases
- **Investigator**: Can create, update, and view cases
- **Officer**: Can view cases and update assigned cases

## License

This project is licensed under the MIT License. 