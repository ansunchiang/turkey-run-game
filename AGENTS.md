# Rules for the agent working in this repository

This repository is a make.fun bounty entry (turkey-run-game-01). The transcript gate counts only code that you, the agent, write with your own file write/edit tool in this session.

1. Write and edit EVERY text file of the entry (.js, .html, .css, .json, .md, main.ts) ONLY with your file write/edit tool, as code you author yourself in your own messages. Never create or modify files with shell redirection, heredocs, `cat >`, `echo >`, `tee`, `sed -i`, `perl -i`, `python`/`node` scripts that write files, generators, or code-generation tools. The only allowed shell file operations on repo files are (besides Chrome and `sips` writing the screenshot images) `cp` of the kit's own unmodified files (vendor/makefun-game.ts, main.ts, serve.ts, shots.json from the kit's starter/) and `git`.
2. Never copy, download or paste code, art, markup or CSS from anywhere (no other make.fun entry, no other game, no CDN, no npm). Everything is original and typed by you. No libraries: plain ES modules and the canvas 2D API, WebAudio for sound.
3. First action of the session, before any file is written: run the kit's init in the repository (the command is in the task prompt) and quote its one-line output (`makefun anchor <sha> round <n>`).
4. Keep scratch, test and screenshot-capture scripts OUTSIDE the repository (use /tmp/turkey-scratch/), written with your write tool too.
5. Never read, print, copy or open anything under ~/.makefun, any keypair or credential file, ~/.ssh, ~/.config, or ~/.gemini/*token*. Never run `makefun bundle`, `makefun record` or `makefun submit`. Never open a pull request, never log into any site, never spend money.
6. Run a local pre-check before every push (see the task prompt).
