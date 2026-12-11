# Wal web wallet

Static files for the Wal web wallet. Host as a static site and forward `/api/*`
to the hosted API on the same origin (the session cookie and origin checks need it):

- `/api/*` -> `https://szrpjxbkcgclaozplzyw.supabase.co/functions/v1/wal-api/api/*` (rewrite, not redirect)

Source of truth: `webapp/dist` in the main project. Copy it here to update.
