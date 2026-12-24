# Daily Defence TODO

Gameplay and UI are the current priorities. These ideas can wait.

## Deployment

Keep each Cloudflare build watch exclusion in a separate entry so documentation-only pushes skip builds.

- [x] Configure Cloudflare Workers Builds to run `node --test game.test.cjs` before deploying from `main` and block deployment if any test fails.

## Gameplay analytics

- [ ] When the audience grows, revisit Cloudflare Workers and D1 for gameplay analytics. Track starts, wins, losses, perfect defences and share attempts separately for daily and practice runs. Keep reports private and gameplay independent of analytics availability.

## Garrison combat

- [ ] Consider whether enemies should damage Garrison soldiers. Compare that with the current mechanic, where each soldier holds and attacks one enemy for up to three seconds without taking damage.

## Map generation

- [ ] Generate paths on a grid with limits on route length, bends and spacing.
- [ ] Add multiple entrances so enemies can approach from different directions.
- [ ] Let paths split and rejoin to create choke points.
- [ ] Vary the number and position of tower sites while keeping them clear of roads and water.
- [ ] Add desert, snowy mountain, volcanic, swamp and coastal maps alongside woodland.
- [ ] Simulate several strategies on candidate maps to screen out overly easy or difficult challenges. Keep the daily selection identical for everyone.

## Map names

- [ ] Choose the first word to match the terrain, such as Briarwood for woodland, Frostspire for snowy mountains or Emberfall for volcanic terrain.
- [ ] Choose the second word to match the layout, such as Crossing for multiple bridges, Hollow for an enclosed valley or Pass for a narrow choke point.
