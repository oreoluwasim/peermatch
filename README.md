[README (2).md](https://github.com/user-attachments/files/35745946/README.2.md)
# PeerMatch (Frontend)

Web client for **PeerMatch — Intelligent Peer Academic Support Matching System**, a Final Year Project at Nile University of Nigeria.

PeerMatch connects students with compatible peer tutors and study partners, lets them book and pay for sessions, study from their own notes with an AI assistant, and gives admins the tools to verify tutors and resolve disputes.

- **Live app:** https://peermatch-ac7q.vercel.app
- **Backend repo:** https://github.com/oreoluwasim/peermatch-api
- **Live API:** https://web-production-55669.up.railway.app

**Author:** Oreoluwa Martha Sim-Afe (20220269) · Supervisor: Mr. Abdulazeez Omeiza Salawu

---

## Tech stack

- React 18
- React Router v6
- Vite
- Tailwind CSS 3
- Deployed on Vercel

---

## Roles and screens

The app has three roles. After login, users are routed to their own area: learner → `/dashboard`, tutor → `/tutor`, admin → `/admin`. All routes except login and registration are protected.

### Learner
- Dashboard with sent and received matches, upcoming sessions and stats
- Profile setup and profile edit
- Match results with Tutor / Study partner filter tabs and live compatibility scores
- Study requests (incoming study-partner requests)
- Book session with Paystack payment
- Sessions list with Join modal and Report button
- AI study bot and upload materials
- Messaging
- Report issue (disputes) and Support chat
- Profile and Settings

### Tutor
- Dashboard with earnings, sessions and pending requests
- Match requests (accept or decline)
- Session manager
- Earnings
- My learners
- Verification form (transcript, tutoring declaration, optional lecturer letter)
- Messaging, Report issue, Support chat
- Profile and Settings

### Admin
- Dashboard with live platform stats
- User management (suspend and reactivate)
- Tutor approvals (approve, reject, revoke verified status)
- Disputes (resolve with a note, contact both parties)
- Support inbox (reply and resolve escalated conversations)
- Settings

---

## Project structure

```
peermatch/
├── public/
├── src/
│   ├── pages/               # One component per screen (25+)
│   ├── components/
│   │   ├── Sidebar.jsx          # Learner navigation
│   │   ├── TutorSidebar.jsx     # Tutor navigation, verified badge
│   │   ├── AdminSidebar.jsx     # Admin navigation
│   │   ├── StatCard.jsx
│   │   └── MatchCard.jsx
│   ├── services/
│   │   ├── api.js               # Every backend call lives here
│   │   ├── authContext.jsx      # Auth state, JWT storage, role-aware validation
│   │   └── useProfileCheck.js   # Redirects to /profile-setup if profile incomplete
│   ├── App.jsx                  # Routes and ProtectedRoute wrapper
│   ├── main.jsx                 # BrowserRouter + AuthProvider
│   └── index.css                # Tailwind directives
├── tailwind.config.js
├── postcss.config.js
├── vercel.json                  # SPA rewrite for React Router
└── package.json
```

---

## Getting started

### Prerequisites

- Node.js 18+
- The backend running locally (see the backend README) or access to the live API

### Install and run

```powershell
git clone https://github.com/oreoluwasim/peermatch.git
cd peermatch
npm install
npm run dev
```

The app runs at http://localhost:5173.

### Point the app at a backend

All API calls are centralised in `src/services/api.js`. The base URL is defined at the top of that file. Use the live Railway URL, or `http://localhost:8000` when running the backend locally.

### Build

```powershell
npm run build
npm run preview
```

---

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Learner | o.simafe@nileuniversity.edu.ng | password123 |
| Learner 2 | c.obi@nileuniversity.edu.ng | password123 |
| Learner 3 | k.eze@nileuniversity.edu.ng | password123 |
| Learner 4 | n.adeleke@nileuniversity.edu.ng | password123 |
| Tutor (verified) | a.kalu@nileuniversity.edu.ng | password123 |
| Tutor (unverified) | e.okafor@nileuniversity.edu.ng | password123 |
| Admin | admin@nileuniversity.edu.ng | admin123 |

These are demo credentials for the seeded database only.

---

## How auth works

- Login and registration return a JWT, which is stored in `localStorage` along with the user object.
- `authContext.jsx` validates the token on every app load. Validation is **role-aware**: learners call `/learner/dashboard`, tutors call `/tutor/dashboard`, admins call `/admin/dashboard`. An invalid token is cleared automatically.
- `ProtectedRoute` in `App.jsx` redirects unauthenticated users to `/login`.
- The learner `/matches` page is gated by `useProfileCheck`, which sends users to `/profile-setup` until at least 4 of 7 profile fields are complete.

---

## Deployment (Vercel)

1. Import the repo into Vercel. The framework preset is Vite.
2. `vercel.json` rewrites all paths to `index.html` so React Router deep links work.
3. Every push to the main branch redeploys automatically.
4. The backend must allow the Vercel origin in its CORS settings, and the backend's `FRONTEND_URL` must match the deployed frontend URL so Paystack returns users to `/payment/verify`.

---

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| App renders as unstyled plain text | `postcss.config.js` must use `export default`, not `module.exports`. Also confirm the `content` array in `tailwind.config.js` covers `./src/**/*.{js,jsx}`. |
| Port 5173 already in use, or old version showing | An earlier dev server is still running. Stop it with Ctrl+C or kill `node.exe` in Task Manager. |
| Login fails after the backend database was reseeded | Stale token. Clear localStorage (F12 → Application → Local Storage) or use an incognito window. |
| Logging in as a second role logs out the first | Tabs on the same domain share localStorage. Use incognito windows to test several roles at once. |
| Vague error on a page | Check the backend terminal or Railway logs for the real error. |

---

## Scope and limitations

- Sessions are held on an agreed external platform (Zoom, Meet). The Join button opens a modal explaining this. There is no in-platform video calling.
- Registration does not send OTP emails.
- Payments run on Paystack test mode, so no real money moves.
- The AI study bot's vector store resets when the backend redeploys, so materials may need re-uploading.

---

## License

Academic project submitted for a Bachelor's degree at Nile University of Nigeria. All rights reserved by the author unless stated otherwise.
