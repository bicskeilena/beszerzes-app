# Beszerzés

Kis webapp beszerzési tételek követésére: belépés, tétel felvétele (megnevezés, mennyiség, állapot), lista, állapotváltás (rendelni kell → megrendelve → megérkezett).

**Stack:** React (Vite) · Supabase (adatbázis + belépés) · Vercel (hosting) · GitHub (kód)

## Futtatás helyben
1. `npm install`
2. Másold le a `.env.example` fájlt `.env.local` néven, és töltsd ki a Supabase-projekt URL-jével és publishable kulcsával
3. Futtasd a `supabase/schema.sql` tartalmát a Supabase SQL Editorban
4. `npm run dev`

A sorszintű biztonság (RLS) miatt mindenki csak a saját tételeit látja.
