# Connected • EDEN Journey

Explore the same archipelago with up to seven other travelers. Each sees the others' movements. The optional Twin Beacons quest links two islands. Story puzzles, weather, collisions and saves remain independent. The relay never reads or writes saves.

## Try it

With Node 22.12+ at the repository root, run `npm ci` and `npm run connected`. Open [Journey](http://127.0.0.1:8787/Journey.html) and start playing.

1. Select **Crew**, choose **Online**, then **Create room**.
2. Copy the invitation or share the eight-character code with a friend using the same server. Opening an invitation pre-fills the code. Each player explicitly selects **Join** before sharing movement.
3. Select **Done** to explore. Open **Crew** again to leave.

The default server listens on loopback. Use two browser profiles to test separate saves. For trusted LAN play set `HOST` to the server's LAN address and have everyone open Journey at that address. `PORT` defaults to 8787. On HTTP outside localhost, share the code manually if the clipboard is unavailable.

**Tabs** works on static hosts with BroadcastChannel. Choose it on both tabs in the same browser profile and origin. This mode never connects to a server. Local saves may be shared between tabs. A suspended tab can disappear and reappear on resume. This mode tracks at most seven neighbors per viewer and colors can repeat.

The same server also serves [Genesis](http://127.0.0.1:8787/Genesis.html) and [Velocity](http://127.0.0.1:8787/Velocity.html).

## Twin Beacons

Two people in the same **Online** room each select **Join beacon quest** in Crew. Head west to Shell Temple and east to Wind Temple, one player at each. Hold both map rings simultaneously for three seconds. If a ring empties before the countdown ends, the crew can try again immediately.

The crew unlocks teal wings and 30% faster flight. Everyone who opts in receives this bonus, including later arrivals, until they opt out or leave. A deliberate last departure clears the win. After an unexpected last disconnect the relay can keep the room objective for six seconds. It never becomes part of a save. Tabs mode and offline files have no beacon relay.

## Integrate

```js
import { connectJourney } from "./connected/client.js";

const crew = connectJourney();
crew.mount(document.querySelector("#crew"));

function frame(player) {
  crew.update({ x: player.x, y: player.y, z: player.z, yaw: player.yaw });
  return crew.peers();
}

// On scene teardown
// crew.close();
```

Call `frame` once per simulation frame. Use each peer's numeric `id` to match its entity, apply the interpolated pose and normalized RGB `color`, and remove missing entities. Yaw is in radians. Journey accepts x and z within ±50 and y from −5 to 32. Adjust the shared protocol and tests before using a different world scale.

For a custom UI omit `mount`. Use `crew.join()` to request a new random room, `crew.join("ABCD2345")` for a specific room or `crew.join("ABCD2345", "tabs")` to stay on-device. The return value is the room code. Subscribe to `crew.subscribe(({ state, count, room, mode, reason }) => {})` to track connection status. It returns an unsubscribe function. `crew.leave()` preserves the mounted lobby. `crew.close()` detaches it and releases connections, subscriptions and timers.

When `crew.status().beacons` is true, call `crew.enlist(true)` to join the quest or `crew.enlist(false)` to leave it. Both methods return false if enrollment is unavailable. Read `challenge` from the status subscription. It is null when inactive or disconnected. Otherwise `shell` and `wind` show beacon occupancy, `remaining` counts down in seconds, `paused` appears during short signal interruptions, and `won` unlocks the room bonus.

## Recovery

When a beacon holder loses connection or stops sending poses for two seconds, teammates should stay in place. The relay pauses a partial hold for up to six seconds. Any participating teammate can refill the missing ring. Only time observed with both rings filled counts. Walking away, opting out or deliberately leaving a held ring resets progress. A stalled server or longer outage may also reset a partial hold.

Room state lives in memory. Returning players get a new socket ID, can receive a different color and need an available slot. Retention after a whole-room outage depends on available relay capacity. Process restarts clear objectives. Rejoining the same code is enough to recover eligible bonuses in trusted rooms. Nothing here authenticates a person's identity.

## Protocol and scope

Online mode uses same-origin WebSockets at `/ag-room/<code>`. Serve through HTTPS with WebSocket upgrades, preserve the original Host and route all peers in a room to the same process. Room codes group players and offer no account authentication. Anyone who knows the code can join. Treat codes as private and avoid logging room paths. This is intended for trusted play. Public service operators need authentication, connection throttling, operational monitoring and abuse controls.

- The server assigns socket IDs and color slots. Clients send quantized `[x,y,z,yaw]` text arrays when movement changes, sampled at about 15 Hz. The server caps messages at 256 bytes and closes connections above 45 messages in a one-second window.
- After a welcome object, each dirty room sends a full snapshot on its next tick. Slow connections skip updates and catch up from the latest snapshot. The relay also refreshes the full snapshot and challenge about once a second. Stationary clients refresh poses every second or faster. Clients adapt interpolation to arrivals over one or two ticks, take the short angle arc, and snap jumps larger than five units.
- Each online room holds eight sockets. The relay defaults to 256 active sockets and keeps no player record after a socket closes. It uses ping/pong heartbeats every 15 seconds. If the welcome advertises `sync: 1`, clients also reconnect after 5.5 seconds of downstream silence. After an established connection drops, clients retry up to four times with backoff and resend their latest position.
- The relay advertises `beacons: 1` in its welcome. Players send the JSON strings `"beacons:on"` or `"beacons:off"` to opt in or out. While enrolled, even stationary players refresh their pose about every 500 ms. The server samples occupancy each tick within 3.8 horizontal units of each temple, ignores samples two seconds old, and owns the countdown and win. Only participants receive challenge reports. The client restores enrollment after reconnect when supported.
- Movement is client-reported. A player can misreport a position, so keep this cooperative bonus separate from competitive scoring and persistent progression. No inventory is shared.

## Verification

Run `node --test test/connected-replay.test.js` to replay delayed and coalesced application snapshots, dropped updates, a saturated sender, silent sockets, old socket callbacks and countdown expiry with a virtual clock. This simulates messages observed by the app, without emulating TCP or a physical network.

Run `node --test test/connected.test.js` for real loopback transport, room isolation, reconnection, membership caps, protocol validation, static file restrictions and tab exchange. With Python Playwright and Chromium installed run `python connected/check.py`. Set `CHROME` if using a system browser. The browser test uses Journey's real header, substitutes fixed player poses for the renderer and checks invite, explicit join, movement and departure in both modes.
Add `--live` to boot two independent WebGL 2 Journey games in software Chromium at saved temple locations and verify the shared win on both HUDs, keyboard movement and departure over the real room connection.

## Relay capacity and pose freshness

Run `node connected/load.mjs` after `npm ci` to produce a JSON report on stdout. The benchmark starts its own relay worker on an ephemeral loopback port. It accepts no target address. Use `node connected/load.mjs --smoke` for a quick 16-player check. Repeating the full command gives independent runs with new Node processes.

One run fills 1, 8, then 32 rooms, eight players per room, in that order. All players send changing poses at a nominal 15 Hz in eight staggered phases. The first 15 updates per sender warm up the room. The next 60 per sender form a four-second sample. Remote recipients match the sequence encoded in yaw to the original sender's pose and timestamp. All senders and receivers share one monotonic clock. The relay uses a separate event loop. The check rejects cross-room data, reordered poses, missing final poses, capacity errors and incomplete cleanup.

- **Send-to-peer age** measures the first remote receipt of a distinct pose, from the sender's WebSocket send call to the recipient's message callback. Each directed pair contributes samples. Self echoes and repeated poses are excluded.
- **Peak age** measures how old the previously received pose was immediately before replacement. **Gap** measures elapsed time between distinct remote updates. Nearest-rank percentiles use milliseconds.
- **Skipped** counts missing intermediate observations relative to seven recipients per update. A snapshot contains the latest pose, so multiple incoming poses in a tick can replace one another. This percentage does not measure TCP packet loss.
- **Cleanup** spans issuing all normal closes through confirming zero open WebSockets, rooms and player records in the relay. This checks lifecycle counters. It cannot establish memory leak freedom.

The load generator and relay share host resources. Scheduling jitter, especially delayed send phases, changes coalescing and freshness. The report includes phase lateness, measured send duration and source hashes. These short local runs exclude browser interpolation, rendering, TLS, real network delays, quest traffic and long sessions. They test operation at the configured cap. A sustained production limit would need deployment-specific testing.

### Recorded runs

Node 24.22.3, ws 8.23.2, Linux x64. Each row uses one run and one tier. The run numbers link to the full measurements.

| Run | Players | Age p50 | Age p95 | Age p99 | Peak age p95 | Skipped | Cleanup |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [1](load.json) | 8 | 32.76 | 61.91 | 64.82 | 129.38 | 1.667% | 2.67 |
| [1](load.json) | 64 | 34.74 | 64.84 | 67.33 | 132.16 | 0.443% | 4.39 |
| [1](load.json) | 256 | 36.53 | 68.78 | 72.00 | 142.63 | 5.768% | 23.66 |
| [2](load-2.json) | 8 | 32.96 | 65.07 | 67.11 | 139.80 | 6.667% | 8.10 |
| [2](load-2.json) | 64 | 35.32 | 67.12 | 81.25 | 142.60 | 5.703% | 9.23 |
| [2](load-2.json) | 256 | 37.37 | 68.22 | 78.19 | 141.03 | 5.508% | 56.20 |
| [3](load-3.json) | 8 | 35.02 | 65.62 | 74.29 | 137.00 | 5.208% | 27.60 |
| [3](load-3.json) | 64 | 34.57 | 64.66 | 69.40 | 133.71 | 3.724% | 15.28 |
| [3](load-3.json) | 256 | 37.89 | 72.77 | 87.36 | 151.03 | 6.986% | 35.86 |

In each run the relay rejected the ninth member of a full room with code 4001 and connection 257 in a separate room with code 1013. Every final pose reached every intended peer, including all 1,792 directed paths at 256 players. All three lifecycle counters reached zero after each tier.

## Two-browser recovery under jitter

With Python Playwright, Chromium and the npm dependencies installed, run the following from the repository root. Omit `CHROME` to use Playwright's bundled browser.

```sh
CHROME=/usr/bin/chromium python connected/jitter.py > /tmp/journey-recovery.json
node --test test/connected-jitter.test.js
```

The Python command runs the live check. The Node tests validate the [archived event trace](jitter.json) and the two fixture files. Both listeners use temporary loopback ports. The fixture starts its own Journey relay and accepts no external destination.

Two independent Chromium profiles load actual Journey games from saved positions inside the temple rings. Each joins the quest through Crew. The fixture schedules each WebSocket application message for forwarding after 35–115 ms, using seed 417 and separate sequences per connection and direction. It preserves order, so queued messages and timer scheduling can increase the observed delay. When two seconds remain, it abruptly closes the second player's link. There is no scripted rejoin. The client must reconnect and enroll on its own, and the server must resume the hold with two seconds remaining.

In the recorded run the relay paused the hold. The fixture forwarded a new welcome after **634 ms** and the resumed countdown after **952 ms**, measured from the cut. Both HUDs showed Beacon flight, the first game received keyboard-driven movement from the second, and the first game observed the second player's departure. No sockets, players or rooms remained. The p95 queue delays were 113.10 ms upstream and 115.46 ms downstream.

These timings measure one local interruption at the forwarding layer. They exclude display latency and do not estimate real packet loss, retransmission, internet latency or mobile reliability. The requested delays are seeded. Browser frame timing, retry jitter and OS scheduling vary across runs.
