# Flipkart Clone (MERN Stack)

A fully responsive, full-stack e-commerce application inspired by Flipkart. Built using the **MERN Stack** (MongoDB, Express, React, Node.js), this project features a robust backend, a dynamic frontend with **Redux Toolkit** for state management, and real-time capabilities using **Socket.io**.

---

## 🚀 Features

### User Features
- **Authentication**: Secure Login and Registration using JWT (stored in HTTP-only cookies).
- **Product Browsing**:
    - View all products with pagination.
    - Filter products by category.
    - Search functionality to find specific items.
    - Detailed product pages with images, descriptions, and ratings.
- **Cart Management**:
    - Add/Remove items to/from the cart.
    - Update quantities.
    - View price summary and total cost.
- **User Profile**: Manage user details (if implemented).
- **Responsive Design**: Optimized for Mobile, Tablet, and Desktop using **Tailwind CSS**.

### Admin Features
- **Dashboard**: Visual analytics using **Recharts**.
- **Product Management**: Create, Update, and Delete products.
- **Order Management**: View and update order statuses.
- **Real-time Updates**: Real-time notifications or updates using Socket.io (if implemented).
- **Admin Authentication**: Protected routes using `ADMIN_SECRET_KEY`.

---

## 🛠️ Tech Stack

### Frontend (Client)
- **Framework**: [React.js](https://reactjs.org/) (with [Vite](https://vitejs.dev/))
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Routing**: [React Router DOM](https://reactrouter.com/)
- **Forms**: React Hook Form + Yup (Validation)
- **HTTP Client**: Axios
- **UI Components**: React Icons, Framer Motion (Animations), React Hot Toast (Notifications)
- **Charts**: Recharts
- **Real-time**: Socket.io-client

### Backend (Server)
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) (with Mongoose ODM)
- **Authentication**: JWT (JSON Web Tokens), Bcryptjs (Password Hashing), Cookie-parser
- **Real-time**: Socket.io
- **Utilities**: Dotenv, CORS, Express Async Handler

---

## 📂 Project Structure

```bash
Flipkart/
├── client/                 # Frontend (React + Vite)
│   ├── public/
│   ├── src/
│   │   ├── api/            # API service calls (Axios)
│   │   ├── assets/         # Images, fonts, etc.
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React Context (if used)
│   │   ├── layouts/        # Page layouts
│   │   ├── pages/          # Application pages (Home, Login, Cart, etc.)
│   │   ├── redux/          # Redux slices and store
│   │   ├── utils/          # Helper functions
│   │   ├── App.jsx         # Main App component
│   │   └── main.jsx        # Entry point
│   ├── index.html
│   ├── package.json
│   └── tailwind.config.js  # Tailwind configuration
│
├── server/                 # Backend (Node + Express)
│   ├── config/             # DB connection etc.
│   ├── controllers/        # Route logic
│   ├── middleware/         # Auth, Error handling middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── utils/              # specific utility functions
│   ├── .env                # Environment variables (do not commit)
│   ├── app.js              # Express app setup
│   └── package.json
│
└── README.md
```

---

## 🏁 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites
- **Node.js**: v14+ (Recommended v18 or v20)
- **MongoDB**: Local instance or MongoDB Atlas connection string.
- **Git**: To clone the repository.

### 1. Clone the Repository
```bash
git clone https://github.com/Anant5555-AI/Flipkart.git
cd Flipkart
```

### 2. Backend Setup (Server)
Navigate to the server directory and install dependencies.

```bash
cd server
npm install
```

**Configuration (.env)**:
Create a `.env` file in the `server` directory and add the following variables:

```env
PORT=5001
MONGODB_URI=mongodb+srv://<your_username>:<your_password>@cluster0.example.mongodb.net/?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=30d
ADMIN_SECRET_KEY=your_admin_secret_key
# CLIENT_URL=http://localhost:5173 (Optional, for CORS)
```

**Start the Server**:
```bash
npm run dev
```
*The server will start on `http://localhost:5001` (or your defined PORT).*

### 3. Frontend Setup (Client)
Open a new terminal, navigate to the client directory, and install dependencies.

```bash
cd client
npm install
```

**Start the Client**:
```bash
npm run dev
```
*The application should now be running on `http://localhost:5173` (default Vite port).*

---

## 🔌 API Endpoints (Overview)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **Auth** | | |
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login user & set cookie |
| `POST` | `/api/auth/logout` | Logout user |
| **Products** | | |
| `GET` | `/api/products` | Get all products (with pagination/search) |
| `GET` | `/api/products/:id` | Get single product details |
| `POST` | `/api/products` | Create a product (Admin only) |
| `PUT` | `/api/products/:id` | Update a product (Admin only) |
| `DELETE` | `/api/products/:id` | Delete a product (Admin only) |
| **Orders** | | |
| `POST` | `/api/orders` | Create a new order |
| `GET` | `/api/orders/myorders` | Get logged-in user's orders |

*(Note: This is a simplified list. Check `server/routes` for all available endpoints.)*

---

## 🤝 Contributing

Contributions are welcome!
1. Fork the project.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📄 License

This project is licensed under the MIT License.
