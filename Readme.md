# ARtify - Full Stack AR E-Commerce Platform

ARtify is a state-of-the-art e-commerce application that enables users to virtually try on glasses, hats, and jewelry using advanced Augmented Reality (AR) directly in their web browser.

## Technology Stack

### Frontend
*   **React 18 + TypeScript**: UI Library and type safety.
*   **Vite**: Build tool.
*   **Tailwind CSS**: Styling.
*   **Three.js**: 3D rendering engine.
*   **MediaPipe Tasks Vision**: Face mesh detection and landmark tracking (FaceLandmarker).
*   **Redux Toolkit**: State management (Cart).

### Backend
*   **Node.js + Express**: API Server.
*   **MongoDB Atlas**: Database storage (Connection string provided).
*   **Mongoose**: ODM for MongoDB.

## Features
1.  **Virtual Try-On**: Real-time overlay of 3D assets (Glasses, Hats, Jewelry) on the user's face using Webcam feed.
2.  **Product Catalog**: Filterable grid of products.
3.  **Shopping Cart**: Redux-managed cart system.
4.  **Order Flow**: Simulation of Stripe payment and Email invoice generation.
5.  **Responsive Design**: Mobile-first UI similar to Lenskart.

## Installation Guide

### Prerequisites
*   Node.js (v16 or higher)
*   npm or yarn

### Setup Steps

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/artify.git
    cd artify
    ```

2.  **Install Dependencies**
    Root directory contains the React app.
    ```bash
    npm install
    # Required packages include: @mediapipe/tasks-vision three @types/three @react-three/fiber react-router-dom @reduxjs/toolkit react-redux lucide-react react-hot-toast
    ```

3.  **Setup Backend**
    Navigate to the server directory (or move the `server/` files to a separate root if deploying separately).
    ```bash
    cd server
    npm install express mongoose cors dotenv
    ```

4.  **Environment Variables**
    Create a `.env` file in the server directory:
    ```env
    MONGODB_URI=mongodb+srv://ankitasharma14112003_db_user:012aaassS@cluster0.okrtwia.mongodb.net/artify?retryWrites=true&w=majority
    PORT=5000
    ```

### Running the Application

1.  **Start Backend**
    ```bash
    # In /server terminal
    npx ts-node index.ts
    ```

2.  **Start Frontend**
    ```bash
    # In root terminal
    npm run dev
    ```

3.  Open browser at `http://localhost:5173` (or port provided by Vite).

## AR Implementation Details

The `VirtualTryOn.tsx` component uses MediaPipe's `FaceLandmarker` to detect 478 3D face landmarks. 
- **Positioning**: We calculate the centroid of relevant landmarks (e.g., between eyes for glasses).
- **Scaling**: We calculate the distance between ear landmarks (Tragus) to scale the 3D model dynamically.
- **Rotation**: We construct a rotation matrix based on vectors formed by eyes (X-axis) and vertical face mid-line (Y-axis) to align the object with the head pose.

## Disclaimer
This application uses a specific MongoDB connection string provided in the requirements. Ensure appropriate security measures (IP whitelisting in Atlas) are taken before deploying to production.