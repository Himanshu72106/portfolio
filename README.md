# Himanshu Tyagi portfolio

Plain HTML, CSS and JavaScript. Nothing to install, no paid services.

## See it on your computer
Unzip the folder and double-click `index.html`.

## Put in your own content
Everything you need to change is in **`content.js`**. Open it in Notepad or VS Code.

| What | Where in content.js |
| --- | --- |
| Email, WhatsApp, LinkedIn, Instagram | `contact` |
| Open for work, or booked | `availability` |
| Showreel (mp4, YouTube or Vimeo link) | `showreel` |
| Your photo | `photo` |
| Projects | `projects` |

**Add a project:** copy one `{ ... }` block in `projects`, paste it, change the values, and keep a comma between blocks. Delete the `sample: true` line on your own work to remove the "(sample)" label.

**Files:** images go in `assets/images`, videos in `assets/videos`. Use lowercase names with dashes. GitHub treats `Reel.mp4` and `reel.mp4` as different files.

**Small thumbnails:** the moving frames in the hero and the strip under the showreel look for a small copy of each thumbnail with `-sm` in the name, 640px wide (`my-film.jpg` and `my-film-sm.jpg`).

**Video sizes:** GitHub refuses files over 100 MB, and 25 MB if you upload through the browser. Put long videos on YouTube or Vimeo and paste the link. For hover previews, export 5 to 10 silent seconds at 960px wide, H.264, with a keyframe every 6 frames so scrubbing stays smooth.

## Publish free on GitHub Pages
1. Create a **public** repository on github.com.
2. Choose **Add file, Upload files**, and drag in everything inside this folder, so that `index.html` sits at the top level. Commit.
3. Go to **Settings, Pages**. Under Branch choose `main` and `/ (root)`, then Save.
4. After a minute or two the site is at `https://USERNAME.github.io/REPOSITORY/`.
5. In `index.html`, find `og:image` and put your full web address there, so shared links show a picture.

Sample images and films were made for this site as placeholders. Fonts: Anybody and Instrument Sans, SIL Open Font License (licences in `assets/fonts`).
