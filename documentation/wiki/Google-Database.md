# "Google Database"

FitCheck uses **Google Cloud Firestore** (Native mode), in Firebase project `fitcheck-685be`. Photos and voice notes are stored in **Firebase Storage**, and Firestore keeps only their links.

## Part 1: Setup and structure

### Setup

1. Created Firebase project `fitcheck-685be` and enabled **Firestore** (Native mode) and **Storage**.
2. Enabled **Firebase Authentication** (email/password and Google).
3. Added security rules (`firestore.rules`, `storage.rules`) so that each user can only read and write their own data.
4. The frontend connects with the Firebase web keys in `.env` (`REACT_APP_FIREBASE_*`). The backend connects with the Firebase Admin SDK on Cloud Run.

> **TODO (backend team):** region of the database, and how the backend authenticates (service account).

### Collections

#### `outfits`: one document per uploaded outfit (written by the frontend)

| Field | Type | Example |
|---|---|---|
| `userId` | string | Firebase uid of the owner |
| `outfitName` | string (1 to 100 characters) | `"Interview look"` |
| `occasion` | string | `"Work"` |
| `aesthetic` | string or null | `"Formal"` |
| `photoUrl` | string | Firebase Storage link |
| `voiceUrl` | string or null | Firebase Storage link |
| `analysisId` | string | the `outfitId` returned by the analysis |
| `createdAt` | timestamp | server time |

> **TODO (backend team):** add the backend's collections the same way: users/profile, analysis results (scores, feedback, best occasion), favorites, style tips.

### Firebase Storage folders

| Path | Holds |
|---|---|
| `outfits/{userId}/{draftId}/photo.{ext}` | outfit photo (image, under 10 MB) |
| `outfits/{userId}/{draftId}/voice.{ext}` | voice note (audio, under 10 MB) |
| `profile/{userId}.jpg` | profile photo |

### Security rules

`firestore.rules`: a signed-in user can read only outfits where `userId` is their uid, and can create one only with those 8 fields. Outfits can't be edited or deleted from the app.

```
match /outfits/{outfitId} {
  allow read: if request.auth != null && resource.data.userId == request.auth.uid;
  allow create: if request.auth != null
    && request.resource.data.userId == request.auth.uid
    && request.resource.data.keys().hasOnly([
      'userId', 'outfitName', 'occasion', 'aesthetic',
      'photoUrl', 'voiceUrl', 'analysisId', 'createdAt'
    ]);
  allow update, delete: if false;
}
```

`storage.rules`: only the signed-in owner can read, upload or delete files in `outfits/{userId}/`, and uploads must be images or audio under 10 MB.

> **TODO (screenshot):** Firestore console with the collections, and one document opened.

## Part 2: How data is added, updated and removed

| Action in the app | What changes | Query |
|---|---|---|
| Upload an outfit: photo step | **Add** file to Storage | `uploadBytes(ref(storage, "outfits/{uid}/{draftId}/photo.jpg"))` |
| Upload an outfit: voice step | **Add** file to Storage | `uploadBytes(ref(storage, "outfits/{uid}/{draftId}/voice.webm"))` |
| Analysis finishes | **Add** an `outfits` document | `addDoc(collection(db, "outfits"), { userId, outfitName, … })` |
| Analysis (backend) | **Add** the analysis result | TODO (backend): e.g. `db.collection(...).doc(outfitId).set(...)` |
| Open My Fits | **Read** the user's outfits, newest first, 1 page at a time | `GET /api/getMyFitList?page=N` → TODO (backend query, e.g. `where("userId","==",uid).orderBy("createdAt","desc")`) |
| Open Favorites, pick a style | **Read** favorites in that category | `GET /api/getFavouriteList?page=N&category=Casual` → TODO (backend query) |
| Tap the heart on a fit | **Update** the favorite flag | `PUT /api/saveFavourites` with `{ outfitId, favourite: true }` |
| Untap the heart | **Update** (remove from favorites) | `PUT /api/saveFavourites` with `{ outfitId, favourite: false }` |
| Save the profile | **Update** name, style goal, aesthetics | `PATCH /api/profile` |
| Change the profile photo | **Add / replace** the file and **update** `photoURL` | `uploadBytes(ref(storage, "profile/{uid}.jpg"))`, then `PATCH /api/profile { photoURL }` |
| Home dashboard | **Read** averages and weekly scores | `GET /api/getAverageAnalysis`, `GET /api/getStyleJourney` |
| Remove a photo before saving | No database change: the draft is discarded | none |

> **TODO (screenshots, before and after):** for one add (new outfit), one update (favorite on and off) and one remove, show the Firestore document before and after.
