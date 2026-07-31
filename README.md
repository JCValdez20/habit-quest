# ⚔️ HabitQuest

> **Turn your daily routines into an RPG adventure.**  
> HabitQuest is a gamified, full-stack habit tracking application built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase. Track your consistency, build streaks, earn Experience Points (XP), and unlock badges as you conquer your daily goals.

---

## ✨ Key Features

* **🛡️ Secure Server-Side Authentication:**
  * Built with `@supabase/ssr` utilizing Next.js Server Actions and Edge Proxy routing (`proxy.ts`).
  * Supports both **Google Cloud OAuth** and traditional **Email/Password** authentication.
  * Zero-flash protected route redirection for authenticated and unauthenticated states.

* **📜 Quest Management (Habit CRUD):**
  * Create, personalize, and archive habits with custom icons, color tags, and XP rewards.
  * Flexible scheduling: Choose between **Daily**, **Weekly**, or **Custom Target Days** (e.g., Mon/Wed/Fri).

* **📅 Interactive Weekly Strip & Calendar:**
  * Dynamic 7-day selector on the dashboard to review past accomplishments or log current check-ins.
  * Month-at-a-glance calendar view to visualize long-term consistency and gaps.

* **🎮 Gamification Engine:**
  * **Experience Points (XP):** Earn XP for every successful habit completion, feeding directly into your RPG profile.
  * **Streak Engine:** Smart consecutive-day math that respects custom habit schedules without breaking weekly streaks on rest days.
  * **Badges & Achievements:** Automatically evaluate milestones and unlock visual trophies as you level up.

* **🌗 Responsive & Theme-Ready UI:**
  * Clean, scannable layout designed for both mobile drawers and desktop collapsible sidebars.
  * Supports light mode (`#F6F3EC`) and dark mode (`#342d2d`) with signature warm amber accents (`#E8A93D`).

---

## 🛠️ Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Framework** | [Next.js 16+](https://nextjs.org/) (App Router, Server Actions, Layouts) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) |
| **Backend & Auth** | [Supabase](https://supabase.com/) (PostgreSQL, Supabase Auth, `@supabase/ssr`) |
| **Deployment** | [Vercel](https://vercel.com/) |

---

## 🚀 Getting Started

### 1. Prerequisites
* **Node.js** (v18.17 or higher)
* A **Supabase** project instance

### 2. Clone the Repository
```bash
git clone [https://github.com/your-username/habitquest.git](https://github.com/your-username/habitquest.git)
cd habitquest