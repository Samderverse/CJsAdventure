CAOIMHE'S PASSPORT – folders for your own files
================================================
Everything is optional. Missing files just fall back to the built-in 3D pictures / phone voices / silence.

art/            Characters and backgrounds (names in the Image Prompt Pack)
                e.g. art/buddy-fox.png, art/caoimhe.png, art/aidan-happy.png, art/bg-france.jpg
art/words/      Word pictures, e.g. art/words/cat.png  (PNG, transparent, square)
audio/ga/       Irish clips from abair.ie, e.g. audio/ga/madra... saved as audio/ga/dog.mp3
                (file name = English name from the prompt pack table)
music/          Background songs. They play quietly on shuffle through the whole game.
                To add one: upload music/my-song.mp3 and add 'my-song' to MUSIC in data.js.
                Keep them calm and under ~1 MB each. Add credits in data.js (CREDITS list).
art/words/      New word pictures: also add the file to ART_FILES in data.js so it shows
                straight away (otherwise the game finds it on its own within a week).
audio/ga/       New Irish clips: also add the name to GA_CLIPS in data.js.

Sound effects are made in code now – there is no sfx/ folder any more.

After adding files to GitHub, bump the version in sw.js (caoimhe-passport-v5 -> v6)
so phones pick up the changes.
