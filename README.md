# Todo List (React + Flask + MySQL)

This project contains a minimal scaffold for a Todo List UI (React) that preserves the design and animations from your HTML, and a Flask backend using MySQL (SQLAlchemy).

Files added:

- [TODO List/backend/app.py](TODO%20List/backend/app.py)
- [TODO List/backend/requirements.txt](TODO%20List/backend/requirements.txt)
- [TODO List/frontend/package.json](TODO%20List/frontend/package.json)
- [TODO List/frontend/public/index.html](TODO%20List/frontend/public/index.html)
- [TODO List/frontend/src/App.js](TODO%20List/frontend/src/App.js)
- [TODO List/frontend/src/index.js](TODO%20List/frontend/src/index.js)
- [TODO List/frontend/src/styles.css](TODO%20List/frontend/src/styles.css)

Quick start (Windows PowerShell)

1) Backend

```powershell
cd "TODO List/backend"
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
# Set DATABASE_URI for MySQL, example:
$env:DATABASE_URI = 'mysql+pymysql://user:password@localhost:3306/todo_db'
# Create database in MySQL (outside of Python) and then initialize schema:
python app.py
# In another terminal: POST http://localhost:5000/api/init-db to create tables (or call with curl/postman)
```

2) Frontend

```powershell
cd "TODO List/frontend"
npm install
npm start
```

Notes:
- Update the `DATABASE_URI` environment variable to match your MySQL credentials and database name.
- The `/api/init-db` endpoint will drop and recreate tables (development convenience only).
- Frontend expects backend at `http://localhost:5000` (change via `REACT_APP_API_URL`).
