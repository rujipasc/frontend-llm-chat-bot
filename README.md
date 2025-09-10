# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/d38fc05c-c5fc-4346-8629-cfa71322573e

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/d38fc05c-c5fc-4346-8629-cfa71322573e) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/d38fc05c-c5fc-4346-8629-cfa71322573e) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
## Auth Integration (Magic Link)

This frontend integrates with a backend that exposes:

- `POST /auth/request-magic` with body `{ email, employeeId? }`
- `GET  /auth/verify-magic?token=...` returns `{ accessToken, refreshToken }`
- `POST /auth/refresh` with body `{ refreshToken }`
- `POST /auth/logout` with `Authorization: Bearer <accessToken>`
- `GET  /users/me` with `Authorization: Bearer <accessToken>` returns `{ ok, user }`

Configure env vars in your `.env` (or Vite env):

```
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_EMPLOYEE_ID=20245728   # optional; keeps login UI email-only
```

Flow:

1. User enters email at `/login`. Frontend calls `POST {{baseUrl}}/auth/request-magic`.
2. User clicks magic link in email.
   - If backend uses GET verify, it will redirect browser to `/magic-callback?accessToken=...&refreshToken=...` (as in your controller). The FE stores tokens, calls `/users/me` to enrich profile, and redirects to `/`.
   - If backend provides only the token, FE can still handle `/auth/callback?token=...` and will POST `{{baseUrl}}/auth/verify-magic` to exchange tokens.
3. Protected routes (e.g. `/`) require login; unauthenticated users are redirected to `/login`.
4. Token refresh and logout are handled in `AuthContext`.
