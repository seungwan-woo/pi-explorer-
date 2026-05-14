<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/7dfeed1c-481a-48fe-9eee-59763d191680

## GitHub Pages

This app is configured to publish with GitHub Actions at:

https://seungwan-woo.github.io/pi-explorer-/

On every push to `main`, `.github/workflows/deploy-pages.yml` builds the Vite app and deploys the `dist` directory to GitHub Pages.

Repository setting required:

1. Go to **Settings > Pages**.
2. Set **Build and deployment > Source** to **GitHub Actions**.
3. Push to `main` or run the **Deploy to GitHub Pages** workflow manually.

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
