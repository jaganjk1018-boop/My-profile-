# User Profile Card Generator

A Flask web application where users submit profile details (name, bio, image URL, and optional role/location/theme) through a form. The backend processes the `POST` request, validates and enriches the data, and returns a formatted profile card for the frontend.

## Project Structure

- `app.py` — Flask server with `GET /`, fallback `POST /`, and JSON `POST /api/profile-card`
- `templates/index.html` — Form and profile card UI template
- `static/styles.css` — Responsive styling and card themes
- `static/app.js` — Async `fetch` POST submission, card rendering, error display, and request/response inspector
- `static/sample-avatar.svg` — Local SVG avatar used by the "Load Sample" button
- `tests/test_app.py` — Unit and integration tests

## Running Locally

```powershell
python app.py
```

Then open `http://127.0.0.1:5000` in your browser.

## Running Tests

```powershell
python -m unittest discover -s tests -v
```

