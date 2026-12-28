# Nitin T.U. portfolio

A pixel-art portfolio that can wear 100 different styles, each with a day and a night version, in 2D and in 3D. Plain HTML, CSS and JavaScript, with no framework.

## Run it

```
npm ci
npm run build
npm start
```

The preview opens at http://127.0.0.1:4200. You can also open `index.html` directly.

Run `npm run build` after every change, because the preview serves the `dist` folder. To publish, upload only the contents of `dist`. The résumé in it includes a phone number and email address.

## What's in it

- **100 styles.** The Style button opens a panel with styles, colour palettes, page layouts, card shapes and ready-made mixes. Each style changes the page, artwork, project icons, garden, constellation, click effects, tab icon and 3D world.
- **Hall of Styles.** A wall of photographs of every style runs up and down behind a sign on the page. Enter it to stand inside a round wall of all 100. Drag to spin it, scroll to move it, or flick it and let it glide. Click a photograph to bring it to the front, and click again to wear that style. The spiral turns the same way, and there is a plain grid too. The style panel shows the same photographs.
- **A header that follows you.** Once you scroll, the header stays at the top with arrows for the previous and next style, and the page keeps your place when the style changes.
- **Loading.** Project pictures and style photographs load only when they are needed, and a small loader shows while one is on its way. The Style button spins while a style downloads.
- **Project cards.** There are 10 layouts and 20 card shapes, such as a ticket, a folder tab, a stamp or a torn page. Each style has its own pairing, and the Layout tab lets you choose another.
- **Moving artwork.** Some styles have a live hero: particles, a wireframe, charts of the real project list, liquid metal and more. In the Layout tab, any style except Pixel Art can borrow one, and the ready-made mixes combine styles this way.
- **Styles that behave differently.** In Modular Dashboard you can drag the project panels around, or move them with Alt and the arrow keys. In Command Palette the arrow keys walk through the projects.
- **Day and night.** The sun in each style's artwork is the switch. Click it and it sets while a matching moon rises.
- **3D world.** The 2D/3D switch opens a flight through the portfolio. The projects are laid out as a constellation: click a tool to see its projects as cards, then click a card to open it.
- **Garden defence.** Press "Defend the garden" near the bottom of the page. The alien shoots, you build and upgrade four kinds of sentry, and waves of bugs, birds and bosses keep coming until your ten lives run out.
- **Languages.** The page is translated into Hindi, Malayalam, Tamil, Kannada, Arabic, Spanish, French, German, Japanese and Chinese. In browsers with a built-in translator it can also handle project details and more languages, on the visitor's device. Elsewhere, the extra languages are links to Google Translate.
- **Read aloud.** Press R to hear the page, or the project that is open. It uses the voices installed on the visitor's device, so not every language has one.
- **Things to play with.** A pixel garden, two smaller games, hidden stars, badges and a command menu.

| Key     | Action                        |
| ------- | ----------------------------- |
| `/`     | Open the command menu         |
| `T`     | Open or close the style panel |
| `[` `]` | Previous or next style        |
| `H`     | Open the Hall of Styles       |
| `D`     | Switch between day and night  |
| `←` `→` | Move between open projects    |
| `Esc`   | Close a window, or go back    |

Choices are remembered in the browser. A link can set them too, for example `?style=bauhaus&mode=dark`. The options are `style`, `mode` (`light` or `dark`), `layout`, `card`, `effect`, `colors` and `bg`. Add `#3d` to open the 3D world directly.

People who prefer reduced motion get the page without scroll effects or animated switches. Sound is off until someone turns it on.

## Add a project

[ADD-A-PROJECT.txt](ADD-A-PROJECT.txt) is the full guide, with a block to copy and a list of things to check. In short:

1. Put a 192 × 108 PNG in `art/logos`, or draw it in `tools/logos.py` so that every style can redraw it.
2. Add the project to the list at the top of `app.js`. The first three are the featured ones.
3. Run `npm run build`. It stops with a message if a field, picture or category colour is missing.

Counts, filters, search, links, the constellation, the 3D world and the artwork update by themselves.

## Where to change things

| To change                               | Edit                                        |
| --------------------------------------- | ------------------------------------------- |
| Projects                                | `app.js`; see `ADD-A-PROJECT.txt`           |
| Career details and page text            | `index.html`                                |
| Styles 1 to 35: colours, fonts, artwork | `styles.mjs`                                |
| Styles 36 to 85                         | `styles.more.mjs`                           |
| Styles 86 to 100                        | `styles.craft.mjs`                          |
| Card layouts and card shapes            | `cards.mjs`                                 |
| Moving hero artwork                     | `live.js`                                   |
| Hall of Styles                          | `hall.js`                                   |
| Rules shared by all styles              | `styles.base.css`                           |
| A style's garden, map and 3D parts      | `scenes.js`                                 |
| How the opposite mode is made           | `tools/modes.mjs`                           |
| Sun, moon and tab icons                 | `daylight.js`                               |
| Style panel and share links             | `themes.js`                                 |
| Project icons                           | `art.js`; shapes come from `tools/icons.py` |
| 3D world and 3D constellation           | `world.js` and `starmap.js`                 |
| Page constellation, badges, Logo Match  | `play.js`                                   |
| Command menu and Bug Invaders           | `explore.js`                                |
| Garden and postcard                     | `dawn.js`                                   |
| Garden animals and birds                | `friends.js`                                |
| Garden defence game                     | `defend.js`                                 |
| Language switching                      | `language.js`                               |
| Translations                            | `lang/*.txt`                                |
| Read aloud                              | `speech.js`                                 |
| Scroll and click effects                | `motion.js` and `parallax.js`               |
| Landscape at the top (pixel style)      | `scene.js` and `scene.worker.js`            |

Don't edit `themes.css`, `styles.js`, `icons.js`, `scene.min.js` or `world.min.js`. They are generated, and so are the `lang/*.js` files.

### Adding or changing a style

Each entry in `styles.mjs`, `styles.more.mjs` and `styles.craft.mjs` describes one style; the comments at the top of the first file explain the fields. The style also needs a line in `scenes.js` and one in `cards.mjs`.

You only design one mode. The build works out the other one from it: backgrounds and text swap, strong colours stay, and faint text is adjusted until it's readable. To fix something by hand:

- `otherCss` adds rules for the generated mode only.
- `other` replaces single colours, such as `{ bg: "#101218" }`.
- Colours written in CAPITALS in a style's `css` or `poster` stay the same in both modes.
- `sun` says where the sun sits in the artwork and which shape it replaces.

### Changing or adding a language

Each `lang/*.txt` file has one phrase per line, in the same order as `lang/en.txt`. The build stops if a line is missing. Changed some English text on the page? Change it in `en.txt` too, or it will stay in English.

To add a language, copy `en.txt`, translate it, and add its code and name to `tongues` in `language.js`. For a language written right to left, add the code to `RTL` as well.

## Artwork

The pictures can be made again with Python and Pillow: `python tools/landscape.py`, `python tools/covers.py` and `python tools/logos.py`. Run `python tools/icons.py` after changing `tools/logos.py`.

The photographs in `art/styles` are taken from the page itself. After changing how a style or the top of the page looks, run `npm run build` and `npm start`, then `python tools/previews.py` for all of them or `python tools/previews.py bauhaus` for one. It takes about a minute.

## Tests

Install Pillow and Playwright for Python and the Playwright Chromium browser, then run `npm test`. To run only some parts, name them: `python tools/check.py daynight starmap`.

The tests check all 100 styles in both modes for readable text and overlaps, and go through the garden, games, style panel, share links and 3D world.
