# InstaTools Installation & Deployment

## Prerequisites
- Node.js 18+
- Docker and Docker Compose (for self-hosting n8n)
- A Firebase project with Authentication and Firestore enabled
- A Meta Developer Account with an Instagram Business integration

## Local Setup
1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Copy `.env.example` to `.env.local` and fill in your Firebase config.
4. Run `npm run dev` to start the Next.js frontend.

## Deployment to Vercel
1. Push this repository to GitHub.
2. Import the project in Vercel.
3. Set up the Environment Variables from `.env.example` in Vercel settings.
4. Deploy.

## n8n Self-Hosting Setup (Railway / VPS)
1. In your VPS or host, install Docker and Docker Compose.
2. Navigate to the `n8n` directory in this repository.
3. Edit the `.env` configuration or replace variables in `docker-compose.yml`.
4. Run `docker-compose up -d`.
5. Import the `n8n/workflow.json` into your n8n interface.
6. Configure your Instagram Graph API access tokens inside the HTTP Request nodes.

## Setting up Meta Webhooks
1. Go to your App Dashboard in Meta Developers.
2. Navigate to the Webhooks product.
3. Select "Instagram" from the dropdown.
4. Set the Callback URL to your Next.js API route (e.g., `https://your-vercel-domain.com/api/webhooks/instagram`) or your n8n Webhook URL.
5. Set the Verify Token to match the `INSTAGRAM_WEBHOOK_VERIFY_TOKEN` in your Next.js environment variables.
6. Subscribe to the `messages` and `comments` fields.

## Instagram Graph API Follower Check Limitations
To verify if a user follows the business, we utilize the `is_user_follow_business` field on the User profile endpoint via the Instagram Graph API. Ensure the token you are using has the appropriate scopes (`instagram_manage_messages`, `instagram_manage_comments`, `instagram_basic`).
