# 🎓 Faculty Site - Academic Management System

A sophisticated and modern web portal designed for academic faculties to showcase their departments, research initiatives, faculty members, and news updates. This application provides both a rich public-facing interface and a secure administrative dashboard for data management.

## 🌟 Key Features

-   **Public Facing Portal**:
    -   **Dynamic Departments**: Explore various academic departments with detailed insights, including student counts and programs.
    -   **Research Showcase**: Dedicated section for ongoing research projects, lead researchers, and publication stats.
    -   **Faculty Directory**: Comprehensive list of faculty members with roles and academic achievements.
    -   **News & Updates**: Stay informed with faculty news, featured breakthroughs, and upcoming events.
    -   **Admissions Portal**: Easy access to undergraduate and postgraduate admission information.
-   **Administrative Dashboard**:
    -   Secure login system for administrators.
    -   Manage departments (add new departments, delete existing ones).
    -   Full visibility of all system data from a centralized dashboard.
-   **RESTful API**:
    -   Internal API endpoints for serving statistics and department data.
-   **Automatic Data Seeding**:
    -   Intelligent initialization that seeds the database with demo data (FCIT/GOUNI context) on the first run.

## 🛠️ Technology Stack

-   **Backend**: [Flask](https://flask.palletsprojects.com/) (Python)
-   **Database**: [SQLAlchemy](https://www.sqlalchemy.org/) with SQLite
-   **Authentication**: [Flask-Login](https://flask-login.readthedocs.io/)
-   **Security**: Werkzeug Security (Password Hashing)
-   **Frontend**: HTML5, Vanilla CSS, Jinja2 Templating

## 🚀 Getting Started


### Prerequisites

-   Python 3.8+
-   `pip` (Python package manager)

### Installation

1.  **Clone the repository** (if applicable) or navigate to the project directory.
2.  **Use the main virtual environment**:
    ```powershell
    .\venv\Scripts\activate
    ```
3.  **If dependencies are missing, install them into that environment**:
    ```powershell
    .\venv\Scripts\python.exe -m pip install -r faculty_site/requirements.txt
    ```

### Interpreter Note

This workspace contains both `venv` and `venv2`. The application is configured to use `venv`.
If you run the project with `venv2\Scripts\python.exe`, you may see:

```text
ModuleNotFoundError: No module named 'flask'
```

### Running the Application

1.  Start the Flask server with the project interpreter:
    ```powershell
    .\venv\Scripts\python.exe .\faculty_site\app.py
    ```
3.  Access the site at: `http://127.0.0.1:11000`

## 🔐 Administrative Access

To access the admin dashboard (`/admin/login`), use the following default credentials (created during initial seed):

-   **Username**: `admin`
-   **Password**: `admin123`

## 📂 Project Structure

```text
faculty_site/
├── faculty_site/          # Main project folder
│   ├── app.py             # Main application and routes
│   ├── requirements.txt   # Project dependencies
│   ├── static/            # CSS, images, and static assets
│   ├── templates/         # Jinja2 HTML templates
│   │   ├── admin/         # Administrative templates
│   │   └── base.html      # Master layout
│   └── instance/          # Database storage (site.db)
└── README.md              # This documentation
```

---
*Developed for academic management excellence.* 🚀
