# NoteFlow

> A soft, clean notes web app — Google Keep essentials with Firebase sync.

Built with **React 19 + Vite + TypeScript + Tailwind CSS + Firebase + Framer Motion**.

## Features

- **Auth** — Email/password, Google OAuth, password reset
- **Notes** — Plain text and checklists (with reorder)
- **Organize** — Pin, archive, soft delete, labels, color-coding
- **Reminders** — Quick presets (later today / tomorrow / next week) + custom datetime
- **Search** — Debounced full-text across title, body, checklist items, labels
- **Filters** — By type, by color
- **Sort** — Last edited, created, title, color
- **View** — Grid (masonry) / List toggle
- **Undo** — Snackbar with 10s undo on delete
- **Export** — Markdown (.md) and Print to PDF
- **Duplicate** — One-click note duplication
- **Theme** — Light / Dark with system preference detection
- **Shortcuts** — `N` new note · `/` search · `Esc` close · `Shift+G` grid · `Shift+L` list
- **Responsive** — Mobile bottom-nav-friendly layout, tablet collapsible sidebar, desktop full layout
- **PWA-ready** — Installable with custom manifest and theme color

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in Firebase credentials
npm run dev
```

Open http://localhost:5173

### Demo mode (no Firebase)

If you don't fill in `.env.local`, the app boots in **Demo mode** — notes are persisted to `localStorage` and you can sign in with a "Try the demo" button on the login page. You'll see a yellow **"Demo"** badge in the top bar.

## Firebase setup (step-by-step)

### 1. Create a Firebase project

1. Go to https://console.firebase.google.com
2. Click **Add project** → follow prompts
3. In the project dashboard, click the **Web** icon (`</>`) to add a web app
4. Copy the `firebaseConfig` values

### 2. Configure the app

```bash
cp .env.example .env.local
```

Edit `.env.local` with the values from step 1:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-app
VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234:web:abcd
```

> ⚠️ **Restart the dev server** after editing `.env.local` — Vite only reads env vars at startup.

### 3. Enable Authentication

In Firebase Console → **Authentication** → **Sign-in method**:
- Enable **Email/Password**
- Enable **Google** (set a support email)

### 4. Create the Firestore database

In Firebase Console → **Firestore Database** → **Create database** → start in **Production mode** → choose a region.

### 5. ⚠️ Deploy the security rules (MOST COMMON FIX)

**This is the #1 reason "notes don't save" — Firestore's default rules deny all writes.**

Two options:

**Option A — Firebase Console (easiest):**
1. Firestore Database → **Rules** tab
2. Replace the contents with the rules from `firestore.rules` in this repo:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{uid}/notes/{noteId} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```
3. Click **Publish**

**Option B — Firebase CLI:**
```bash
npm i -g firebase-tools
firebase login
firebase use --add           # select your project
firebase deploy --only firestore
```

### 6. Sign in & create a note

1. Restart `npm run dev` if you haven't already
2. Sign up with your email
3. Click the **+** button (or press `N`) to create a note
4. The top bar should now show a green **"Synced"** badge

## Troubleshooting

| Problem | Solution |
| --- | --- |
| Top bar shows yellow **"Demo"** instead of green **"Synced"** | `.env.local` is missing or has placeholder values. Fill in real credentials and restart `npm run dev`. |
| "Firestore denied the request…" snackbar | Deploy the security rules (step 5 above). Default rules block all writes. |
| Notes appear briefly then disappear | You might be in Test mode and the 30-day window expired. Switch to Production mode + deploy the rules above. |
| Google sign-in popup closes immediately | Enable Google as a sign-in provider in Firebase Console → Authentication → Sign-in method. |
| "auth/operation-not-allowed" error | Same as above — enable the provider in Firebase Console. |
| Notes save but don't sync across devices | Check that you created the **Firestore database** (not just Auth) and that the rules are deployed. |
| Console shows `[NoteFlow] Demo mode` on page load | Env vars didn't load. Make sure the file is named exactly `.env.local` (not `.env`) and restart the server. |

The app logs a clear diagnostic on startup. Open browser DevTools → Console to see whether Firebase is connected and which env vars (if any) are missing.

## Project structure

```
src/
  components/   UI components (NoteCard, NoteEditor, Sidebar, Topbar, FAB, …)
  contexts/     AuthContext, ThemeContext, NotesContext
  firebase/     config, auth, firestore, security rules
  hooks/        useDebounce, useKeyboardShortcuts
  pages/        Login, Signup, Forgot, App, Settings, NotFound
  types/        Shared TypeScript types
  utils/        date, color, export, sort, helpers, errors, firebaseStatus
  styles/       global styles

firestore.rules          # Firestore security rules (root, ready to deploy)
firebase.json            # Firebase project config (for `firebase deploy`)
.env.example             # Template — copy to .env.local
```

## Scripts

```bash
npm run dev      # Vite dev server
npm run build    # Production build (tsc + vite build)
npm run preview  # Preview the production build
npm run lint     # ESLint
```

## Keyboard shortcuts

| Key         | Action                |
| ----------- | --------------------- |
| `N`         | New text note         |
| `/`         | Focus search          |
| `Esc`       | Close editor / modal  |
| `Shift + G` | Switch to grid view   |
| `Shift + L` | Switch to list view   |

## License

MIT
