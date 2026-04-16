# Project & Task Management System

This project is a simple management system for projects and tasks, built using HTML, CSS, and JavaScript for the frontend, and PHP (API) with a MySQL database for the backend.

## Features

-   **Project Management:** Add, edit, delete, and view projects.
-   **Task Management:** Add, edit, delete, and view tasks associated with each project.
-   **Logical Linking:** Tasks are dynamically linked to their respective projects.
-   **Task Filtering:** Ability to filter tasks by project and status.
-   **Task Counter:** Displays the number of tasks assigned to each project.
-   **Interactive UI:** A modern and attractive dashboard design.
-   **System Messages:** Real-time feedback for success/failure operations and loading states.
-   **Delete Confirmation:** Confirmation prompts before deleting any item to prevent accidental data loss.
-   **Dashboard Statistics:** Summarized overview of total projects and tasks.

## Technologies Used

-   **Frontend:**
    -   HTML5
    -   CSS3 (Modern UI design)
    -   JavaScript (Vanilla JS)
    -   Font Awesome (For icons)
-   **Backend:**
    -   PHP (RESTful API pattern)
-   **Database:**
    -   MySQL

## System Requirements

To ensure the project runs correctly, you need a web server environment that supports PHP and MySQL (e.g., XAMPP, WAMP, MAMP, or Docker).

1.  **Web Server (Apache/Nginx):** With PHP support.
2.  **PHP:** Version 7.4 or higher (8.x recommended).
3.  **MySQL:** Or MariaDB.

## Installation & Setup

Follow these steps to run the project on your local machine:

### 1. Database Setup

A.  **Create Database:**
    Open phpMyAdmin or any MySQL management tool (like MySQL Workbench, DBeaver) and create a new database named `project_management_db`.

B.  **Import SQL Schema:**
    The database setup file is located within the project directory at `public/database/`. Import the `.sql` file found in that folder into the database you just created to set up the tables and initial data.

C.  **Update Connection Settings:**
    Ensure that the `config/database.php` file is updated with your correct database credentials (username, password, database name).
    Example:
    define('DB_USER', 'root');
    define('DB_PASS', '');

### 2. Project Files Setup

A.  **Deploy Files:**
    -   If using XAMPP/WAMP/MAMP, place the `project_management` folder (containing `public`, `api`, `config`, etc.) inside the `htdocs` (for XAMPP) or `www` (for WAMP) directory.
    -   Example: `C:\xampp\htdocs\project_management\`

B.  **Access the Frontend:**
    Open your browser and navigate to:
    `http://localhost/project_management/public/`

    **Important Note:** If you change the folder name or path, you must update the `API_BASE_URL` variable in `public/js/main.js` to match the correct API path.
    Example:
    `const API_BASE_URL = window.location.protocol + "//" + window.location.hostname + "/my_projects/project_management/api/";`

## Application Navigation

-   **Sidebar:** Use the sidebar links (Dashboard, Projects, Tasks, Settings) to navigate between pages.
-   **Projects Page:**
    -   Add a new project by clicking "Add New Project".
    -   Edit or delete existing projects via the actions column in the table.
-   **Tasks Page:**
    -   Select a project from the "Select project to view tasks" dropdown.
    -   Filter tasks by status (Pending, In Progress, Completed).
    -   Manage tasks (Add, Edit, Delete) for the currently selected project.

---

## Additional Notes

-   The UI and code comments are written in Arabic.
-   The project focuses on code simplicity and clarity for educational purposes.
-   **No Authentication System:** This system is designed for basic testing and evaluation and does not include a login/sign-up mechanism.
-   **Security:** For production environments, it is essential to use Prepared Statements for all SQL queries, implement input validation, and include protection mechanisms against XSS/CSRF attacks.
-   The design can be further enhanced using CSS frameworks like Bootstrap or Tailwind CSS.