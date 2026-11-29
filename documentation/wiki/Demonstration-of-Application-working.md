# Demonstration of Application working

Each screenshot shows the live app at [https://fitcheck-frontend-35306326656.us-west1.run.app](https://fitcheck-frontend-35306326656.us-west1.run.app).

## 1. Results for each team member

Each member signed in with their own account and uploaded their own outfits. Each user sees only their own data.

| Member | Home dashboard | Style Analysis result |
|---|---|---|
| Vinanti Pansari | ![](images/demo-user1-home.png) | ![](images/demo-user1-analysis.png) |
| Prachee Patil | ![](images/demo-user2-home.png) | ![](images/demo-user2-analysis.png) |
| Varsha Vinod | ![](images/demo-user3-home.png) | ![](images/demo-user3-analysis.png) |

> **TODO:** at least 2 members. Use the Home page and one Style Analysis page for each.

## 2. Adding a new image to Google Photos changes the output

1. **Before:** My Fits and the Home dashboard before the new outfit.
   ![](images/demo-gphotos-before.png)
2. **Add the photo:** a new outfit photo added to the user's Google Photos account.
   ![](images/demo-gphotos-added.png)
3. **Pick it in FitCheck:** Upload Outfit → Choose photo → **From Google Photos**, then choose the new photo in the Google Photos Picker.
   ![](images/demo-gphotos-picker.png)
4. **After:** the new Style Analysis result, and the updated totals, average score and Style Journey graph on Home.
   ![](images/demo-gphotos-after.png)

## 3. How audio is gathered, and how it changes the output

On step 2 of Upload Outfit, the user either **records a voice note** in the browser (up to 2 minutes, using the microphone) or **uploads an audio file** (MP3, WAV or M4A, up to 25 MB). The audio is uploaded to Firebase Storage, and its link is sent with the photo for analysis, so Gemini can use what the user says (for example "I'm wearing this to a job interview and feel a bit overdressed") in its feedback.

| | Screenshot |
|---|---|
| Recording a voice note | ![](images/demo-audio-record.png) |
| Same photo **without** a voice note: result | ![](images/demo-audio-without.png) |
| Same photo **with** a voice note: result | ![](images/demo-audio-with.png) |

> **TODO:** upload the same photo twice, once with and once without a voice note, and show both results side by side.

## 4. Data stored in the "Google Database"

> **TODO (screenshots):** Firebase console → Firestore, showing the collections and one outfit document; Firebase Storage, showing the `outfits/{userId}/{draftId}/` folder with `photo` and `voice` files.

![](images/demo-firestore.png)
![](images/demo-storage.png)

See the ["Google Database"](Google-Database) page for the full structure.

## 5. How the app uses the Google Gemini API (photo and audio)

The frontend never calls Gemini directly. It uploads the files, then asks the backend to analyze them. The backend calls Gemini with both the photo and the audio.

**Request from the app**: `POST /api/analyze`

```json
{
  "image": "https://firebasestorage.googleapis.com/.../photo.jpg",
  "audio": "https://firebasestorage.googleapis.com/.../voice.webm",
  "outfitName": "Interview look",
  "occasion": "Work",
  "category": "Formal"
}
```

**Response**:

```json
{ "status": "success", "outfitId": "ed676136-32b4-4d0b-8488-10065ce8c318" }
```

The app then opens Style Analysis, which loads the result with `GET /api/getOutfitAnalysis?userId=…&outfitId=…`, and the Tips page loads `GET /api/outfits/{outfitId}/style-tips`.

> **TODO (screenshots):** the Network tab showing the `analyze` request and response; one full `getOutfitAnalysis` response; the backend code that calls Gemini with the image and audio.

![](images/demo-gemini-request.png)
![](images/demo-gemini-response.png)

## 6. ADK use and deployment of the agents

FitCheck uses two Google ADK agents:

- **AestheticAnalyzer**: analyzes each outfit when it is uploaded.
- **StyleMentor**: writes the style tips and recommendations.

> **TODO (backend team):** screenshots of the agent code and of the agents deployed (Cloud Run or Agent Engine console).

![](images/demo-adk-code.png)
![](images/demo-adk-deployed.png)
