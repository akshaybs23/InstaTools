# InstaTools

InstaTools is a complete production-ready Instagram automation SaaS similar to ManyChat but focused specifically on automatic DM replies triggered by Instagram comments.

## Goal
Users connect their Instagram Business accounts and create automations.
Example:
Someone comments a specific keyword (e.g., "price").
InstaTools automatically sends a DM: "Hi 👋 Here is the product link: https://example.com"

## Features
- **Follower-gated Auto DM**: Checks if the user follows the account. If yes, sends the requested link. If no, sends a follow request.
- **Authentication**: Firebase Authentication with Google Login support.
- **Instagram Connection**: Connect your Instagram Business account via OAuth.
- **Automation Dashboard**: Manage and create keyword-based triggers and DM responses.
- **Analytics**: Track messages sent, trigger counts, failed messages, active automations, and follower conversion rates.
- **n8n Integration**: Support for workflow automation.
- **Self-Hosted n8n**: Provided `docker-compose.yml` to keep operational costs low.

## Tech Stack
- Next.js (App Router, Tailwind CSS, TypeScript)
- Firebase (Auth, Firestore)
- Instagram Graph API
- n8n (Self-hosted via Docker)

## Setup & Deployment
Please check the `INSTALLATION.md` for detailed instructions.
