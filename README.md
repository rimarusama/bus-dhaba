# Bus Dhaba · बस ढाबा

A 3D browser game about running a highway dhaba. You are Preeto. Your Nana ji turned his last roadways bus into a kitchen beside the highway at Murthal, and now it is yours.

![The bus, the kitchen and the finished restaurant](play.jpg)

## How it plays

- A bus halts for twenty minutes, which is 48 seconds of play. Slap rotis in the tandoor, flip parathas, catch the chai before it boils over, feed everyone, and take the money before the horn.
- Drivers decide where a bus stops. Win them over from Bunty's, across the road, with good food, happy passengers and a fair envelope.
- Get seven of the twelve buses by Lohri, 13 January, and the depot makes you its official halt.
- Build the bus up in five stages: pakka yard, family hall, AC restaurant, upstairs hall, rooftop.
- Then open five more dhabas: Solan, Jaisalmer, Khandala, Kullu and Khardung La.

On a keyboard: `A` tandoor, `S` tawa, `D` chai, `1` to `7` the tables, `0` the driver.

## Run it

There is nothing to install or build. Open `index.html` in a browser, or put the folder on any static host. It needs WebGL, and it loads its lettering from Google Fonts.

The game saves in the browser. When it runs as a Claude artifact, it also saves to your Claude account.

## The files

| File | What is in it |
| --- | --- |
| `sim.js` | The rules: the halt, the drivers, the money, growing. No drawing code. |
| `test.js` | `node test.js` plays hundreds of games with robot owners. It checks that the accounts add up and that the game stays hard but winnable. |
| `kit.js` | The drawing kit: soft shapes, painted signs, lights, smoke. |
| `people.js` | Everyone you see, Preeto included. |
| `place.js` | The bus, the kitchen, the yard, the highway and Bunty's. |
| `land.js` | The country around each of the six dhabas. |
| `grow.js` | The floors, tables and buildings for each stage. |
| `scene.js` | What moves: the sky, the buses, the waiters, the food, the camera. |
| `game.js` | The screens, taps, sounds and saves. |
| `three.min.js` | [three.js](https://threejs.org) r159, MIT licence. |

Food prices and wages follow published figures for December 2026. The people, the buses, the crowds, the building costs, and the prices of butter, coal and land are made up.
