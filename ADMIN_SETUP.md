# Portfolio Admin Dashboard — Setup & Deployment Guide

This project runs **both** the public 3D portfolio (`/`) and the Admin Dashboard (`/admin/`) inside **one codebase** and **one Vercel project**.

---

## 1. Supabase Database & Storage Setup

1. Create a project at [supabase.com](https://supabase.com/).
2. Open **SQL Editor → New query** in your Supabase Dashboard.
3. Copy the entire contents of `supabase/migrations/001_initial_schema.sql` and run it.
   - Creates all tables (`admin_users`, `site_content`, `skills`, `projects`, `process_steps`, `navigation_items`, `media_assets`, `contact_messages`, `content_revisions`).
   - Enables Row Level Security (`RLS`) on every table.
   - Creates the `portfolio-media` public Storage bucket with admin-only upload/delete policies.
   - Seeds the initial portfolio content so the live site matches your existing portfolio immediately.

---

## 2. Create Your Administrator Login

Public signup is disabled. Create your admin user in Supabase:

1. In Supabase Dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Enter your admin **Email** and a strong **Password**, and check **Auto Confirm User**.
3. Copy the newly created user's **UUID** (`User UID`).
4. Run this in **SQL Editor**:

```sql
insert into public.admin_users (user_id, email, role)
values ('PASTE-USER-UUID-HERE', 'your-admin-email@example.com', 'owner');
```

5. For password recovery emails (`/admin/reset-password/`), go to **Authentication → URL Configuration** in Supabase and add:
   - Site URL: `https://tutorial090.vercel.app`
   - Redirect URLs: `https://tutorial090.vercel.app/admin/reset-password/`

---

## 3. Vercel Environment Variables

In **Vercel → Project → Settings → Environment Variables**, add:

| Name | Value | Required |
|---|---|---|
| `VITE_SUPABASE_URL` | Your Supabase Project URL (`https://xxxx.supabase.co`) | Yes |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase `anon` public key | Yes |
| `SUPABASE_URL` | Same Supabase Project URL (used by `/api/contact`) | Yes |
| `SUPABASE_ANON_KEY` | Same Supabase `anon` key (used by `/api/contact`) | Yes |

> **Security Note:** Never add `SUPABASE_SERVICE_ROLE_KEY` to any `VITE_*` variable. The frontend uses only the `anon` key paired with authenticated Supabase Auth sessions and PostgreSQL Row Level Security (`is_admin()`).

---

## 4. Admin Routes

- `/admin/` and `/admin/login/` — Administrator Sign In & Password Reset
- `/admin/dashboard/` — Live Database Overview
- `/admin/hero/` — Hero Section Editor (Draft / Publish / Unpublish / History)
- `/admin/about/` — About Section Editor
- `/admin/skills/` — Skills Manager
- `/admin/projects/` — Projects Manager (Cover & Gallery uploads, Stack tags, URLs)
- `/admin/process/` — Process Steps Manager
- `/admin/navigation/` — Navigation Links Manager
- `/admin/media/` — Media Library (Images & Videos, Search, Replace, Usage-guarded Delete)
- `/admin/messages/` — Private Contact Inbox
- `/admin/seo/` — SEO & Open Graph Manager
- `/admin/settings/` — Appearance, Section Headings & Contact Info
