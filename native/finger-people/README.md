# Finger People

Open Finger People.app on macOS 13 or later (Apple silicon or Intel). There are no runtime dependencies. This build is ad hoc signed and has no Apple notarization. If macOS blocks a downloaded copy, play the web edition at https://caelinsutch.com/experiments/finger-people or build locally.

Keep the pointer over the active window. Rest up to five fingers on the trackpad and move them together. The small pad mirrors each contact in the color of its character. A heart appears and the app requests one tap when two people join hands. Mouse drag moves one person.

Two or more contacts temporarily hide the Dock and menu bar and restrict app switching. Press Escape or lift all fingers to restore shortcuts. Command-Q quits. Some macOS gestures may still interrupt play.

## Build from source

From this folder on a Mac with Xcode Command Line Tools, run `./build.sh`, then `open "dist/Finger People.app"`. The build tests simulated touch identity, collisions, five contacts, haptic callbacks and shortcut restoration. Physical haptics and OS gestures require a trackpad to verify.

To update the portfolio download, copy `dist/Finger-People.zip` to `../../apps/web/public/experiments/`. The web edition uses touchscreens, mouse or keyboard. Browsers don't expose individual Mac trackpad contacts.
