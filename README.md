# Skyledger

A free airline management game that runs in your browser, formerly called Slotbound. Money never runs out. Reputation, rivals, aircraft deliveries, airport slots and night bans decide how fast you grow.

## Play

Play online at https://acadianmapper.github.io/airliner/. There is nothing to install.

1. Found your airline and choose a home base.
2. Order aircraft and plan each one's week, by aircraft or by route.
3. Let the clock run, speed it up, or press **Fly the day**.
4. Watch your bookings, fares and rivals, and build your reputation.

Your airline is saved in the browser you play in, so it doesn't carry over to another browser, device or web address.

See [CHANGELOG.md](CHANGELOG.md) for what's new.

## Run it on your computer

There is no build step, but the map only loads when the files come from a web server. In this folder, run:

```
python3 -m http.server
```

Then open http://localhost:8000. You need an internet connection, because the page loads D3 from cdnjs and topojson-client from jsDelivr.

## Files

- `index.html`, `style.css`: the page and its look.
- `airports.js`: airport data, including runway lengths.
- `rules.js`: the aircraft types and game rules.
- `map.js`, `planner.js`, `pages.js`, `company.js`: the map, flight planning and other screens.
- `app.js`: saving, the clock and startup.
- `land.json`: map outlines.
- `fonts/`: the Barlow font, under the SIL Open Font License in `fonts/LICENSE.txt`.

Rival airlines are invented. Aircraft names belong to their makers, who have no part in this game.

## Credits

- Airport codes, names, locations and runways: [OurAirports](https://ourairports.com/data/), public domain.
- City populations, used to estimate market sizes: [GeoNames](https://www.geonames.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
