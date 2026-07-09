# Automated Marksheet Generator
This is a full-stack Marksheet generation application built with React (Vite) and Node.js/Express, mapping to a persistent MySQL database.

## System Requirements
To run this project on any other PC or laptop, ensure the following software is installed:
1. **[Node.js](https://nodejs.org/en/download/)** (v16.0 or higher recommended)
2. **[MySQL](https://dev.mysql.com/downloads/installer/)** (MySQL Server & MySQL Workbench)
3. **[Visual Studio Code](https://code.visualstudio.com/)** (or any code editor)

---

## Step 1: Database Setup (MySQL)
Before starting the backend, you need to set up the local database system.
1. Open **MySQL Workbench** or your MySQL command line.
2. Import the provided SQL script to construct the database automatically:
   - File location: `server/marksheet_db.sql`
   - You can copy its contents and run it, or import the schema file directly.
   - *(Optional manual setup)*: If you prefer, simply create a schema named `marksheet_db`:
     ```sql
     CREATE DATABASE marksheet_db;
     ```
3. Update the database connection credentials securely.
   Navigate to the `server/` folder and create or edit the `.env` file. You define your local credentials here instead of modifying code:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=marksheet_db
   PORT=3000
   ```

---

## Step 2: Start the Backend (Server)
The backend acts as the bridge to the MySQL database.
1. Open your terminal in Visual Studio Code.
2. Navigate into the background server folder:
   ```bash
   cd server
   ```
3. Install the dependencies for the server (Express, MySQL2, CORS, etc):
   ```bash
   npm install
   ```
4. Start the Node.js Express server:
   ```bash
   node server.js
   ```
   *You should see a message confirming the server is listening, usually on `http://localhost:5000` or `3000`.*

---

## Step 3: Start the Frontend (React App)
Now launch the user interface.
1. Open a **new, split terminal** in Visual Studio Code (leave the backend server running!).
2. Make sure you are in the root directory `marksheet-generator` (you may need to run `cd ..` if you are in the server folder).
3. Install the React dependencies:
   ```bash
   npm install
   ```
4. Start the Vite React app development server:
   ```bash
   npm run dev
   ```
5. Vite will display a local URL (e.g., `http://localhost:5173/`). `Ctrl + Click` this link to open the Marksheet Generator Dashboard in your browser!

---

### Troubleshooting Tips
- **CORS Error:** If the frontend can't fetch data, make sure both servers (Node.js and Vite) are running simultaneously in different terminals.
- **Access Denied Error:** This indicates your MySQL `DB_PASSWORD` in `server/.env` is incorrect or the user does not have adequate privileges.
- **Port already in use:** If React or Node complains about a port, make sure you don't have older instances of the app stuck running in the background.
