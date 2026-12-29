# Meet up in Walk

Walk runs without a room or a relay. Serve the repository from its root with
`python -m http.server 8000 --bind 127.0.0.1` and open
[Walk](http://127.0.0.1:8000/walk.html). Open Meet up, join, copy the invite
and open it in a second tab of the same browser profile. Confirm Join room in
that tab. BroadcastChannel uses the same origin and storage partition. A link
without a relay cannot connect different devices. The public build only offers
same-browser rooms and solo races. It ignores external relay addresses in links.
Local testing accepts a loopback relay only on a loopback page.

Open Races to start a room race or select Solo ghost without joining. All joined
players on standby travel to the start when a room race begins. A solo run
ignores room starts. Leave the room first for a completely local trial.
Personal bests and replay frames live in this browser's local storage per
course. Clearing site data removes them. The first run sets the time to beat.

- Bike along Mass Ave with W, A and D. Hold Shift to sprint. B rings the bell.
- Fly forward with the up arrow, turn with A and D, climb with W and descend
  with S. The course goes east of BU Bridge and over the Harvard Bridge deck.
- Use WASD and Shift to run the Common loop. Space jumps.

## Loopback relay

Run `node multiplayer/dev-relay.mjs` with Node 24, then open
[the relay test room](http://127.0.0.1:8000/walk.html?room=river&relay=ws%3A%2F%2F127.0.0.1%3A8787).
Use a second tab or another browser. This development server listens only on
127.0.0.1. Set PORT to change its port. Stop it with Ctrl+C.
Run `node --test viewer/multiplayer.test.mjs` for the protocol and map tests.

## Optional deployment

From this directory, with an authenticated Cloudflare account and Wrangler
available, deploy with this command.

```sh
npx wrangler deploy
```

The [WebSocket room](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)
uses a single hibernating Durable Object per slug with a
[SQLite class migration](https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/).
For a self-hosted copy, set `RELAY_URL` in `viewer/multiplayer-net.mjs` to
the complete trusted endpoint, such as `wss://YOUR-HOST/rooms`. This is the
only external endpoint that copy will use. An invite cannot substitute a
different host or path. Check the displayed endpoint before joining.
If the relay disconnects, local tabs can still meet while Walk retries.

## Protocol and limits

The endpoint accepts a WebSocket upgrade with room and id query parameters.
The room is a slug up to 32 characters. The id is 16 random hex digits for
this visit. The server sends `time <unix-ms>` for clock alignment, then
forwards validated text poses to other sockets in the room. See decode in
viewer/multiplayer-net.mjs for the field list. Poses are sent every 50 ms.
Positions are Walk grid feet, yaw is clockwise from north in radians. A race
has a course, id, creation time, absolute start (zero while staging), and
ordered elapsed splits in milliseconds. Departures send a leave flag. Peers
expire from the view after eight seconds without a pose.

Each room allows 24 participants. The relay forwards at most 30 messages per
rolling second from each sender and skips the rest, so a stalled connection can
catch up. It disconnects anyone who keeps flooding or sends over 512 bytes. No
free text, accounts, recorded routes or persistent room records go to the
server. Poses include the chosen nickname, appearance, in-game location,
gestures and race progress. The relay does not log them. As with any WebSocket
endpoint the host can see connection metadata and payloads. Treat the slug as
shareable. Anyone with it and the endpoint can join, see positions and initiate
a race. Times are client reported. The relay provides no anti-cheat or private
access control.

The caps are per room and socket. Before promoting a public endpoint, consider
origin restrictions, abuse controls and a usage budget. A full room at
20 Hz has substantial fanout. There is no guarantee of zero hosting cost.
