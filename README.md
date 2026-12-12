# My Uzbekistan Spend

A simple mobile web app for STEAM AHEAD 2026 and YALA 2026 delegations to log what they spend in Uzbekistan, in so'm or US dollars, with reminders three times a day.

- App: `index.html`. Delegates join with their name, country, role and grade, then add spending in about 10 seconds.
- Live dashboard: `admin.html`. Combined totals by country, category, city and day, plus a CSV export for the Economic Impact Calculator. Protected by an admin passcode.
- Data and reminders: a Supabase project (Postgres with row-level security; the website can only call a fixed set of functions). Reminders are sent at about 9am, 2pm and 8pm Tashkent time.

Individual entries are confidential to the SIMCC Secretariat. Only combined totals are shared.
