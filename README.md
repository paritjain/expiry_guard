This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
Markdown
# ExpiryGuard 🥑

ExpiryGuard is a smart, full-stack food inventory tracker and waste reduction platform. It helps users manage their groceries, tracks shelf-life in real-time, alerts them before items spoil, and dynamically suggests recipes based on ingredients that need to be used immediately.

## 🔴 The Problem It Solves
Food waste is a staggering economic and environmental crisis. Households globally throw away billions of dollars in groceries every year simply because they forget what is hidden in the back of their refrigerators. This behavior directly accelerates landfill methane emissions and drains household budgets. 

**ExpiryGuard solves this by eliminating "fridge amnesia."** It answers the daily question, *"What should I make for dinner?"* while prioritizing sustainability and financial savings.

---

## ✨ Key Features

- **📊 Urgency Dashboard:** A clean, color-coded interface that visually categorizes inventory into **Fresh** (Green), **Expiring Soon** (Yellow), and **Expired** (Red) based on dynamic real-time tracking.
- **🍳 "Use-It-Up" Recipe Engine:** Integrates with recipe data to suggest specific dishes utilizing the user's top 3 closest-to-expiring items.
- **💡 Actionable Analytics:** A personal sustainability tracker that calculates the percentage of food saved versus wasted, alongside an estimated tracking of financial savings.
- **🔄 Multi-Device Sync:** Built with user authentication, allowing multiple household members to log in and manage a shared kitchen inventory simultaneously.

---

## 🛠️ Tech Stack

- **Frontend:** React.js / Next.js (App Router), Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB via Mongoose Object Modeling
- **State Management:** React Context API / React Hooks
- **Background Tasks:** Node-cron (for scheduled inventory status checks)

---

## 📐 Data Architecture

The application relies on a relational MongoDB schema mapping users to their unique kitchen ecosystems:

[ User Model ]
│
└───► [ FoodItem Model ]
├── name
├── category (Dairy, Produce, Meat, etc.)
├── expiryDate
└── status ('fresh', 'expiring_soon', 'expired', 'consumed')


---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher)
- MongoDB Atlas account or local MongoDB instance

### Installation & Local Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/yourusername/expiryguard.git](https://github.com/yourusername/expiryguard.git)
   cd expiryguard
Install dependencies for both backend and frontend:

Bash
# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
Configure Environment Variables:
Create a .env file in the backend directory:

Code snippet
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
Run the application:

Bash
# Start backend server (from backend folder)
npm run dev

# Start frontend client (from frontend folder)
npm start
🛣️ Roadmap & Future Enhancements
[ ] AI Receipt Scanning (OCR): Integrate an AI Vision API (like OpenAI or Gemini) to extract food items automatically from a photo of a grocery receipt.

[ ] Barcode Integration: Implement scanner access via device cameras to log manufactured food items instantly.

[ ] Web Push Notifications: Send native mobile/desktop alerts 48 hours before an item reaches its expiration point.

Created with 💚 to promote zero-waste cooking and sustainable kitchens.


***

## 💡 Pro-Tips for Finalizing Your README
* **Add Screenshots:** Once Antigravity completes the project, take 2–3 clean screenshots of the finished UI (the dashboard, the recipe list, and the analytics charts) and upload them to a folder in your repo called `/assets`. You can embed them in the markdown using `![Dashboard Image](./assets/dashboard.png)`.
* **Add a "Live Demo" Link:** If you host this online (e.g., Vercel for frontend, Render or Railway for backend), place a prominent link right under the main title header. A working demo makes a portfolio project 10x more impactful.
