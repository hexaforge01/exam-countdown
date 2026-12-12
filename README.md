# Exam Countdown

[Open the live countdown](https://hexaforge01.github.io/exam-countdown/)

Deathwatch counts down to **January 11, 2027 at midnight in Tashkent (UTC+5)**. The clock shows the same remaining time worldwide and stops at zero when the exam date arrives.

Move the pointer through the exam hall to light the glass and leave a blood trail. Click or tap to add a dripping stain. Sound starts muted. Use the speaker button for the ambient drone, or the corner button for full screen where supported. The scene respects reduced-motion preferences.

Open `index.html` directly, or run `python3 -m http.server` in this directory. All fonts, artwork, styles and scripts are included.

The `datetime` on the `#target` element in `index.html` sets the deadline. When changing the exam schedule, update the visible date, time and timezone labels to match.

## Artwork and type

The exam hall in `assets/corridor.webp` was created with OpenAI ImageGen. Barlow Condensed and Cormorant Garamond are bundled under the SIL Open Font License. Their license files are in `assets/`.
