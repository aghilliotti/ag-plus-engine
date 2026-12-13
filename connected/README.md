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
