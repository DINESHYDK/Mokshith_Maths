<p align="center"><img src="docs/images/banner.webp" alt="Gully Maths. Gully the tennis ball at all ten stages, from newborn to Stadium Legend, in a cricket stadium at night"></p>

Gully Maths is a maths game for children around Class 5, made for a phone and played like street cricket. You learn a skill, bat through a short round, and beat the boss of each world. Gully, a tennis ball with big dreams, grows up along the way.

It runs in the browser, installs like an app, and works without internet.

## What is inside

- **10 worlds, 100 levels**: adding, times tables, division, fractions, decimals, measures, shapes and more.
- **Short lessons first.** Each new idea is something to look at and tap, not a page to read.
- **Kind to mistakes.** A miss brings a hint and another try, never a red cross or lost points. Missed questions come back later.
- **An Arcade** with five quick matches, and My Match, where players pick their own topics and time.
- **Ten bosses and ten stages of Gully**, with real cricket sounds and vibration on Android.

### Learn and explore

<img src="docs/images/learn.webp" width="760" alt="Three screens: the winding level map of Fraction Park, a lesson comparing three sevenths and five sevenths, and the list of worlds">

### Bat

<img src="docs/images/play.webp" width="760" alt="Three screens: an Arcade question with the number pad, a right answer scoring a SIX, and Gully hitting the last ball of a world past the boss">

### Watch Gully grow

<table>
<tr>
<td width="34%"><img src="docs/images/growing.webp" alt="Animation: Gully glows, jumps and becomes Net Star"></td>
<td><img src="docs/images/more.webp" alt="Two screens: the Arcade with its five matches, and Gully's own page with her stages and the sound and vibration switches"></td>
</tr>
</table>

## Run it

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Open the address it prints. To play on a phone, connect it to the same Wi-Fi and open the "Network" address.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the game for development |
| `npm test` | Runs all the tests |
| `npm run build` | Makes the finished game in `dist/` |
| `npm run preview` | Opens the finished game, with offline play |
| `npm run cloud` | Runs the finished game with accounts and a test database on this computer |
| `npm run staging` | Puts this version on the private test site ([guide](docs/DEMO_ACCOUNTS.md)) |
| `npm run deploy` | Puts the finished game online (needs a Cloudflare login) |

**Test mode:** with `npm run dev`, add `/?playtest=1` to the address. Every level is open, and real progress is not touched.

## How it is built

React 19 and Vite, with plain JavaScript and CSS. Progress is saved on the phone first. Players with an account also get a copy online, through a small Cloudflare Worker (`worker/`) and a D1 database.

```
src/
  engine/      The maths: questions, hints, levels, stars and scores. No screens here, so it is easy to test
  components/  The screens: map, levels, lessons, Arcade, welcome and accounts
  coach/       The Coach dashboard at /coach, for a grown-up
  storage/     Saves and loads the player's progress
  utils/       Sound, vibration and the Back button
  pwa/         Installing the app and playing offline
```

To go deeper:

- [`docs/LEVELS.md`](docs/LEVELS.md): all 100 levels and the rules behind them
- [`docs/ARCADE.md`](docs/ARCADE.md): how the Arcade works
- [`docs/CHARACTER.md`](docs/CHARACTER.md): who Gully is
- [`design.md`](design.md): colours, type and buttons
- [`docs/STATUS.md`](docs/STATUS.md): what was built, step by step
- [`CLAUDE.md`](CLAUDE.md): a map of the code

## What comes next

Putting the game online, then accounts so progress is safe if a phone is lost. The plan is in [`docs/CLOUD_PLAN.md`](docs/CLOUD_PLAN.md).

## Credits

- Sounds: [bat hit](https://freesound.org/people/bowlingballout/sounds/860786/) by bowlingballout (CC0), and growing and footstep sounds from [Mixkit](https://mixkit.co) (Mixkit Sound Effects Free License). All others are made in code.
- Fonts: Fredoka and Nunito. Icons: [Lucide](https://lucide.dev).
