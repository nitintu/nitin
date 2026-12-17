# Nitin T.U. portfolio

Open index.html directly, or run npm ci, npm run build and npm start. The local preview uses http://127.0.0.1:4200. Publish only the contents of dist. The supplied résumé includes a phone number and email address.

Edit project descriptions in app.js and career details in index.html. The Three.js scene in scene.js is bundled with its pixel layers by tools/build.mjs. Rebuild after editing. The static sunset appears when WebGL2 is unavailable. The sun is a keyboard-accessible switch. Sound is opt-in.

The source artwork can be regenerated with Python and Pillow using python tools/landscape.py and python tools/covers.py. To test, install Pillow and Playwright for Python and the Playwright Chromium browser, then run npm test.

