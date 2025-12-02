# Pyoseon Bus Info Web

Bus-only static site for Pyoseon showing key routes and stops. All taxi, bicycle, and rental-car features have been removed.

## Features
- Route cards for 600/780/730 with mock next-bus times.
- Bus stop map via Leaflet + OpenStreetMap.
- Language toggle (labels stay in English for now).
- Responsive layout for mobile, tablet, and desktop.
- Manual refresh to simulate live updates.

## Tech Stack
- HTML5, CSS3, JavaScript (ES6+)
- Leaflet.js + OpenStreetMap
- Font Awesome, Noto Sans KR

## Project Structure
- index.html      (main page)
- styles.css      (styles)
- script.js       (UI logic and i18n)
- config.js       (bus API and cache settings)
- test_map.html   (map test page)
- run_server.sh   (simple local server for Linux/macOS)
- run_server.bat  (simple local server for Windows)

## Run Locally
Serve the static files with any local server.

```bash
# Python 3
python -m http.server 8000

# Node.js (http-server needed)
npx http-server

# PHP
php -S localhost:8000
```

Open `http://localhost:8000` in your browser.

## API Setup (optional)
If you have a Jeju bus API key, set it in `config.js` (`JEJU_BUS.API_KEY`). Maps work without any keys because they use OpenStreetMap.

## License
MIT. See `LICENSE` for details.
