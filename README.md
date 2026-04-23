# DMP Inventory 2026 — 3D Printing Filament Manager

## Setup (one-time)

### 1. Create a Supabase project
1. Go to [supabase.com](https://supabase.com) → New Project
2. In the SQL Editor, run both migration files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rpc_functions.sql`
3. Copy your **Project URL** and **anon/public key** from Project → Settings → API

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` and fill in:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### 3. Install & run
```bash
npm install
npm run dev
```
Open `http://localhost:5173` on your Mac.

### 4. Deploy to Vercel (for iPhone access)
1. Push repo to GitHub
2. Import project at [vercel.com](https://vercel.com)
3. Add environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
4. Deploy — you'll get a `https://` URL
5. On iPhone Safari, open the URL → Share → **Add to Home Screen**

---

## Workflow

### Adding a spool
1. Weigh the full spool (filament + roller) on your scale
2. Open the app → **Add Spool**
3. Select brand, type, color, roller type
4. Enter gross weight — app shows live net filament weight
5. Submit → roll number displayed (e.g. `PLA_RED_001`)
6. Type that into your **Nekko PM220** → print QR label → stick on spool

### Re-weighing after use (removing from AMS)
1. Weigh the spool
2. Scan the QR label with the app (or navigate to it in Inventory)
3. Tap **Re-weigh** → enter new gross weight → save

### Swapping rollers
On Spool Detail → **Swap Roller** → select new roller → app recalculates net weight

### Low stock alerts
Settings → Low Stock Thresholds → set minimum total grams per type+color.  
Purchase List shows all combos below threshold with a copyable shopping list.
