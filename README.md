# Fleetly admin

Het web-panel van Fleetly voor dispatchers en general admins: chauffeurs, voertuigen, badges en toestellen, ritten, schade, incidenten, documenten en instellingen. Next.js 16 (App Router), praat alleen met de Fleetly-API, nooit rechtstreeks met de database.

Productcontext: `PRODUCT.md`. De API, de database en de docs staan in het repo `fleetly` (hier verwacht als `../fleetly`).

## Lokaal starten

1. Start in `../fleetly` de lokale Supabase-stack en de API (zie daar `.env.example`): `npx supabase start`, daarna `npm run start:dev` op poort 3001.
2. Hier: kopieer `.env.example` naar `.env.local` en vul in:

   ```
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable of anon key uit `npx supabase status`>
   NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
   ```

3. `npm install`, dan `npm run dev` en open http://localhost:3000.

Op sommige machines blijft `next dev` hangen; gebruik dan `npm run build && npx next start` (zie `.claude/skills/run-fleetly-admin/SKILL.md`).

## Controleren

```bash
npm run lint
npx next typegen && npx tsc --noEmit
npm run test:e2e        # Playwright; de lokale stack en de API moeten draaien
```

## Online

Vercel (Hobby tijdens het bouwen). Stappen en variabelen: `../fleetly/docs/setup.md`, stap 5.
