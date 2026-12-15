# Frozen Fish Camp

A tap-and-drag idle arcade game set on a snowy shore. Walk your survivor around a fenced camp, grab fish from the docks, grill them, serve hungry visitors and spend the cash on build spots that grow the camp across six areas, from the first dock to Aurora Ridge.

Keep `index.html`, `arctic.js` and `three.min.js` in the same folder. Open `index.html` in a modern browser or serve the folder as a static site. Three.js r160 is bundled under its MIT license. Devices without WebGL fall back to the original lightweight canvas renderer.

## Cameras and controls

Classic opens by default with a fixed isometric view of the same 3D camp as Explorer and Aerial. Your camera choice is saved locally. The 3D scene uses a generated mountain panorama, spruce and terrain textures bundled in `arctic.js`, articulated character meshes and animated water.

Use **V** or tap the camera button to cycle between Classic, Explorer (third person) and Aerial. Switching cameras preserves your camp, inventory and position. In Explorer, drag on the left half to walk and on the right half to look around. On a keyboard, use WASD or the arrow keys to move and Q/E to turn. Optional sound is in the menu.

## How to play

- Drag anywhere (or use the arrow keys / WASD) to walk.
- Walk onto a dock to pick up raw fish, drop them on a grill's left spot, and pick up cooked fish on the right.
- Stock the counter from inside the fence. Visitors leave cash on the green spot. The north cashier costs $400 and the south cashier costs $2,000. Each sends sales from their own window straight to your wallet.
- Walk onto a marked pad to pay toward a building or equipment upgrade. Stay to finish, or step off and come back with more cash. Walk off and back on for the next equipment level. Gold markers open the next area.
- Upgrade docks and grills on the spots next to them; hire runners, servers and guards.
- Drop unwanted items in a trash bin.
- Tap **Hire** to fill two paid slots, with at most one runner, one server and one guard. Build the bunkhouse to unlock the third slot. Older saves keep one worker per role in menu order up to the limit and receive a refund for extra hires. Hired workers draw wages every 30 seconds from sales counters first and then your wallet. They pause if there isn’t enough cash. Helpers built on the map are permanent and have no wages.
- Tap **Lv** to see your level goals. Meeting all three levels you up, pays a reward and makes the game harder.

## Survival

Building the fishing boat starts Survival with 3 morale. Choose Relaxed in the menu before building the boat to play without morale losses.

- Sell 40 fish to visitors on day 1. Sales by servers count. Targets increase over time and with new grills and counters. Each morning sets the target for the entire day.
- Starting on day 2, complete a shore job each day. The quota rises to two on the south shore and three at Drift Bay, starting the next morning. On storm days the starred assignment must be one of the completed jobs. Tap the forecast to see the tasks.
- Every third day brings a higher target and less patient visitors.
- At dawn, lose 1 morale per missed goal and 1 each for riots and missed payroll, each counted once per day. A clean day restores 1 morale, up to 3.
- At zero morale the camp closes. Retry from that morning or replay it in Relaxed mode.

Run `node winter.test.cjs` for survival checks and `node server.test.cjs` for server routing.

## Beyond the cove

- Open Drift Bay from the cove. Choose a market for export orders, a bunkhouse for a third paid slot or a radio station for relay runs. You can eventually build all three.
- Combine the radio station and lighthouse to reach Aurora Ridge. Build the field hospital and weather station in either order to unlock the rescue base. Complete the Aurora evacuation to bring the survivors home.
- Expand carefully. The final daily target reaches 420 sales and 525 during storms. Train helpers and upgrade production before taking on another area.

## Nights and shore jobs

After building the fishing boat, tap the forecast to pause and choose a job. Each day lasts two minutes, including 35 seconds of night. Cold makes workers slower and visitors less patient. Stand on the orange Stoke pad to warm camp for 70 seconds. The brazier protects the crew at night. The furnace provides permanent warmth and improves demand.

Each job pays once per day. Unfinished jobs carry over at dawn. Canceling a delivery forfeits packed fish.

| Unlock | Job | Reward |
| --- | --- | --- |
| Fishing boat | Deliver three cooked fish | $45 |
| First expansion | Catch three golden trout | $145 |
| South expansion | Deliver ten cooked fish to the harbour | $360 |
| Cove | Light four beacons in 24 seconds | $570 |
| Lighthouse | Complete a rescue run in 38 seconds | $1,250 |
| Fish market | Deliver 12 cooked fish | $1,600 |
| Radio station | Complete the relay in 19 seconds | $1,450 |
| Weather station | Survey the ridge in 13 seconds | $2,000 |
| Field hospital | Retrieve supplies in 26 seconds | $2,200 |
| Rescue base | Complete the evacuation in 27 seconds | $3,500 |

## Challenges

- Visitors have patience bars. Angry visitors fill the mood bar, and when it is full they riot, steal fish and cash and knock over grills. Run into rioters to chase them off and stand next to a broken grill to fix it.
- Random events that unlock as you level up: rush hours, VIP visitors, polar bear raids, blizzards, grill fires, seagull raids, frozen docks, sled orders, food critics and worker strikes.

Progress is saved in the browser (localStorage).
