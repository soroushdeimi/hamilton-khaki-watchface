# Hamilton Khaki Aviation — Tizen watch face

A custom Tizen (web) watch face for the Samsung Galaxy Watch3 (SM-R840, 360×360),
replicating a black Hamilton Khaki Aviation chronograph: matte charcoal dial,
eagle-wing motif, aviation numerals, red-tipped live seconds hand, and working
chronograph layout.

## Project layout

```
config.xml              Tizen web app manifest (WATCH_CLOCK category)
index.html              The face: a single 360×360 SVG dial (eagle wing as embedded PNG)
css/style.css           Styling
js/app.js               Clock + chronograph logic
icon.png                App icon
ref.png                 Design reference
my-photo-plus/          360×360 still render for the My Photo+ fallback (see below)
```

## Build a .wgt

With the Tizen CLI (`~/tizen-studio/tools/ide/bin/tizen`):

```sh
tizen package -t wgt -s <signing-profile> -- <build-dir>
```

The package id must be exactly 10 characters.

## Install note (Galaxy Watch3 / Tizen 5.5)

Installing a self-signed `.wgt` on this watch is blocked at the OS level: the
device trust store (`/usr/share/ca-certificates/fingerprint/`) revokes every
distributor root the public Tizen SDK can sign for, and the roots it still
trusts are Samsung-controlled (VD / GEAR2 / Samsung DEVELOPER) with no issuable
developer leaf anymore. Result: `cert-svc` rejects the chain at install
(`-12 <-3>` root absent, `-12 <-32>` non-trusted/revoked).

The only method that works for custom art on this watch is the built-in
**My Photo+** face: push a 360×360 image and select it.

```sh
sdb push my-photo-plus/HamiltonDial.png /opt/usr/home/owner/media/Images/
sdb shell mediadb-update -r /opt/usr/home/owner/media/Images
# then on the watch: Watch faces -> My Photo+ -> Customize -> Add photo
```
