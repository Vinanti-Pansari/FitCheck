# Code

**Repository:** [https://github.com/Vinanti-Pansari/FitCheck](https://github.com/Vinanti-Pansari/FitCheck)

It holds all the code, HTML, images, media and supporting files for both the frontend and the backend.

## Structure

```
FitCheck/
├── frontend/                React SPA
│   ├── public/              index.html, favicon
│   ├── src/
│   │   ├── assets/          images, illustrations, SVG icons
│   │   ├── components/      reusable UI (Navbar, Sidebar, FitCard, JourneyGraph, Modal, Toast, ...)
│   │   ├── context/         AuthContext (sign-in state, session timeout)
│   │   ├── data/            shared lists (styles, date ranges)
│   │   ├── hooks/           reusable logic (useFits, useStyleJourney, usePhotoUpload, ...)
│   │   ├── pages/           one folder per screen (Home, UploadOutfit, MyFits, Favorites, ...)
│   │   ├── redux/           store and slices
│   │   ├── services/        API, Firebase, Google Photos, Analytics and logging
│   │   ├── styles/          global CSS
│   │   ├── App.jsx          routes
│   │   └── index.js         entry point
│   ├── Dockerfile           build and serve with nginx on Cloud Run
│   ├── nginx.conf
│   ├── firestore.rules
│   ├── storage.rules
│   └── package.json
│
├── backend/                 Express / Node
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── services/
│   ├── models/
│   ├── app.js
│   └── package.json
│
├── README.md
└── documentation/           Presentation.pdf, Analytics&Logging report
```

> **TODO:** the repo must have this structure. Move the frontend into `frontend/` and add the backend under `backend/`, then fill in the backend folder names to match.

## Run it locally

```bash
# Frontend
cd frontend
cp .env.example .env      # add the Firebase, API and Google Analytics values
npm install
npm start                 # http://localhost:3000

# Backend
cd backend
npm install
npm start                 # TODO (backend team): port and required env values
```

## Deploy

The frontend is built into a Docker image (`frontend/Dockerfile`) and deployed to **Cloud Run** (us-west1). TODO (backend team): backend deploy steps.
