# MaxMinz

MaxMinz is a private linear-programming workspace. Create a minimization or maximization model, solve it with the two-phase simplex method, and keep the objective, constraints, and result in your account.

## Features

- Register and sign in to a personal workspace.
- Define 1–8 non-negative decision variables and up to 20 constraints.
- Use `≤`, `≥`, and `=` constraints.
- Review the optimal objective value, variable values, and constraint slack.
- Save, revisit, and delete your own models.

## Local setup

1. Install the PHP and JavaScript dependencies:

   ```sh
   composer install
   npm install
   ```

2. Configure `.env` and set `DB_CONNECTION`/`DB_DATABASE` to a working database. For SQLite, leave `DB_DATABASE` unset to use Laravel's `database/database.sqlite` default, or set it to an absolute path.

3. Run migrations and start the application:

   ```sh
   php artisan migrate
   npm run dev
   ```

   In another terminal, run `php artisan serve`.

## Checks

```sh
php artisan test
npx tsc --noEmit
npm run build
```
