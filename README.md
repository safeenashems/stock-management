# Stock Management System

A full-stack Stock Management System built using **Node.js, Express.js, MongoDB Atlas, HTML, CSS and JavaScript**.

The application provides a dashboard to manage product inventory, with data stored in MongoDB Atlas.


**Dashboard**
<img width="1897" height="1013" alt="Screenshot 2026-12-02 153836" src="https://github.com/user-attachments/assets/cdfe2c87-c98f-4a91-8e57-6deb8014c707" />


## Live Demo

[View Live Dashboard](https://stock-management-910e.onrender.com)

## Features

- View product inventory
- Add new products
- Edit existing product details
- Delete products
- Store and retrieve product data using MongoDB Atlas
- REST API built with Express.js
- Responsive frontend dashboard

## Tech Stack

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js
- Mongoose

**Database**
- MongoDB Atlas

**Deployment**
- Render

## Product Information

The system manages product details such as:

- Product ID
- Product name
- Category
- Unit price
- Quantity
- Location

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account

### Installation

1. Clone the repository:

   ```bash
   git clone <your-github-repository-url>
   ```

2. Navigate to the project folder:

   ```bash
   cd stock-management
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the project root and add your MongoDB connection string:

   ```env
   MONGO_URI=your_mongodb_connection_string
   PORT=3000
   ```

   Replace the placeholder with your own MongoDB Atlas connection string. Do not share or commit your database credentials.

5. Start the application:

   ```bash
   node server.js
   ```

6. Open your browser and visit:

   ```text
   http://localhost:3000
   ```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/products` | Retrieve products |
| GET | `/products/:id` | Retrieve a product by ID |
| POST | `/products` | Add a new product |
| PUT | `/products/:id` | Update a product |
| DELETE | `/products/:id` | Delete a product |

## Environment Variables

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `PORT` | Port used by the server |

## Deployment

The application is deployed on Render, with MongoDB Atlas used for database storage.

## Future Improvements

- User authentication and authorization
- Stock alerts for low inventory
- Inventory reports and analytics
- Search and filtering
- Role-based access control

## Author

Developed as a full-stack web development project.
