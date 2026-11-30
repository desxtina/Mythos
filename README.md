# MYTHOS
this is my project for the web programming class i took the fall of 2025. i love mythologies, and a wiki dedicated to them was something i found to be missing from the internet. the current version is not my favorite, but it still excites me, and hopefully does the same for you.

## Technical Details

MYTHOS is a full-stack mythology encyclopedia built with a Django REST backend and a React single-page frontend.

### Technology Stack

- **Backend:** Django 5.1 and Django REST Framework
- **Frontend:** React 19, React Router, Vite, Tailwind CSS
- **Database:** SQLite
- **Authentication:** Django session authentication with CSRF protection
- **Content Editing:** django-ckeditor and CKEditor image uploads
- **Other Libraries:** django-taggit, django-cors-headers, django-colorfield, Axios, React Markdown, Rehype Sanitize, and Remark GFM

### Architecture

The backend exposes JSON API endpoints under `/api/`, while the React application communicates with those endpoints through Axios. Vite proxies API requests to the Django development server at `http://127.0.0.1:8000`, allowing the frontend and backend to run on separate development ports.

The Django project is divided into applications:

- `accounts` handles user profiles, sign-in, sign-up, profile settings, and password changes.
- `content` manages mythologies, categories, articles, article edit history, tags, infoboxes, and sources.
- `discuss` provides mythology and article discussion threads with nested posts.
- `search` provides content search functionality.
- `config` contains the Django project settings and top-level URL routing.
- `frontend` contains the React and Vite user interface.

### Data Model

- A **Mythology** has a name, slug, description, categories, articles, and a discussion thread.
- A **Category** belongs to a mythology and may be nested beneath another category.
- An **Article** belongs to a mythology and category and contains rich-text content, an article type, infobox data, sources, tags, and publication status.
- An **ArticleEditLog** preserves edits made to an article.
- A **Profile** extends Django’s user model with a role and profile color.
- A **Thread** represents a discussion connected to a mythology or article.
- A **Post** represents a thread comment and can contain replies to other posts.

### Main Features

- Browse mythologies, nested categories, and articles
- View rich-text article content with sanitized Markdown or HTML rendering
- Sign up, sign in, update profiles, and change passwords
- View and manage user discussion threads
- Search project content
- Manage mythologies and articles through the Django admin interface
- Upload CKEditor images to restricted, dated media directories

### Running Locally

Run the backend in one terminal:

```powershell
py -m pip install -r requirements.txt
py manage.py migrate
py manage.py runserver
```

The Django server is available at `http://127.0.0.1:8000/`.

Run the frontend in another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Vite normally serves the React application at `http://localhost:5173/`.
