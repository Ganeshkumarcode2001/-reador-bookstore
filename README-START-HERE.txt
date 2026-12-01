READOR REACT + NODE + MYSQL STARTER
===================================

This ZIP contains:
1. client/       React frontend created with Vite
2. server/       Node.js + Express backend starter
3. legacy-source/ Your original Reador website, preserved for migration
4. client/public/assets/ Original website images and icons
5. client/src/  Original CSS files plus starter React pages

REQUIREMENTS
------------
- Node.js (LTS) and npm
- VS Code
- MySQL Server / MySQL Workbench (needed later for database features)

STEP 1 - OPEN PROJECT
--------------------
Extract this ZIP.
Open the extracted "reador-react-fullstack" folder in VS Code.

STEP 2 - INSTALL FRONTEND PACKAGES
----------------------------------
Open Terminal in VS Code:

cd client
npm install

STEP 3 - START FRONTEND
-----------------------
In the same terminal:

npm run dev

Open the Local URL shown by Vite (normally http://localhost:5173).

STEP 4 - INSTALL BACKEND PACKAGES
---------------------------------
Open a SECOND terminal in VS Code. From the project root:

cd server
npm install

STEP 5 - START BACKEND
----------------------
In the second terminal:

npm run dev

Test in browser: http://localhost:5000/
You should see a JSON message saying the Reador backend is running.

STEP 6 - MYSQL (WHEN READY)
---------------------------
1. Create a database named reador_db in MySQL.
2. Copy server/.env.example to server/.env.
3. Update DB_USER and DB_PASSWORD in server/.env.
4. Create the books table before testing GET /api/books.

IMPORTANT
---------
- The original HTML, JavaScript, CSS and assets are preserved in legacy-source.
- This is a React/Node project starter, not a completed conversion of every old HTML page.
- The starter React pages are placeholders. Migrate each original page into React components one at a time.
- Existing stylesheets are copied into client/src. Some old CSS selectors may need adjustment during migration.
- Do not copy the old HTML files over client/index.html.
- Never upload your real .env file or database password to GitHub.
