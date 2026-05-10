# ⚡ KuRuMi ChaT API

Fastest Simi Chat API for Messenger Bots — built with Node.js + MongoDB, deployed on Vercel.

## Setup

1. Clone the repo
2. Install dependencies: `npm install`
3. Add `MONGODB_URI` to Vercel environment variables
4. Deploy: `vercel --prod`

## Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/kurumi` | Main chat reply |
| POST | `/api/kurumi/teach` | Teach new response |
| DELETE | `/api/kurumi/remove` | Remove a response |
| GET | `/api/kurumi/list` | List triggers |
| GET | `/api/kurumi/list/all` | Teacher leaderboard |
| PUT | `/api/kurumi/edit` | Edit a trigger |
| GET | `/api/kurumi/msg` | Search triggers |

## Usage in GoatBot

Change your bot's API URL to point to your deployed Vercel URL.
Replace `/api/hinata` with `/api/kurumi` in the bot command file.

## Author

**N1SA9**
