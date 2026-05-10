# ⚡ Shadow ChaT API

Fastest Simi Chat API for Messenger Bots — built with Node.js + MongoDB, deployed on Vercel.

## Setup

1. Clone the repo
2. Install dependencies: `npm install`
3. Add `MONGODB_URI` to Vercel environment variables
4. Deploy: `vercel --prod`

## Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/shadow` | Main chat reply |
| POST | `/api/shadow/teach` | Teach new response |
| DELETE | `/api/shadow/remove` | Remove a response |
| GET | `/api/shadow/list` | List triggers |
| GET | `/api/shadow/list/all` | Teacher leaderboard |
| PUT | `/api/shadow/edit` | Edit a trigger |
| GET | `/api/shadow/msg` | Search triggers |

## Usage in GoatBot

Change your bot's API URL to point to your deployed Vercel URL.
Replace `/api/rocky` with `/api/shadow` in the bot command file.

## Author

**Rocky**
