# Offcut

[Play Offcut on GitHub Pages](https://prince1github.github.io/offcut/)

A five-round daily estimation game with fifteen illustrated objects and unlimited practice sets. Drag a straight line across an illustrated object and try to cut off the requested share. Each round awards up to 100 points based on the area of the smaller piece.

## Run locally

From the repository root, start a local web server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open [localhost:8000](http://localhost:8000). The browser loads native JavaScript modules over HTTP. All artwork is drawn on the canvas. The app has no third-party runtime dependencies or build step.

## Play

Drag to aim, then select **Make the cut**. For keyboard controls, focus the board using Tab, use arrow keys to move the line, and press Q or E to rotate it. Tab to the button and press Enter to commit.

Each three-day rotation deals the whole collection. Practice uses a separate shuffled deck and keeps your current set when you switch back to the daily within a visit. Reset aim restores the starting line. Press Enter while focused on the board to commit or advance. After a set, expand the round breakdown to compare every cut with its target.

The theme follows the system until you toggle the moon or sun button. Your choice is saved on this browser.

Targets follow the player's local calendar date when the page opens. Finished rounds are saved in browser local storage. After the fifth cut, **Share score** copies the daily result or displays selectable text if clipboard access is unavailable.

## Project layout

```text
public/
  index.html       Page structure and instructions
  styles.css       Responsive layout and visual styles
  js/
    app.js         Round progression, controls, and sharing
    board.js       Canvas rendering and pointer/keyboard input
    objects.js     Object catalogue and original five scoring outlines
    collection.js  Additional hand-illustrated objects and outlines
    lineups.js     Daily rotation and practice deck
    theme.js       System theme and saved preference
    artwork.js     Illustrations drawn inside those outlines
    game.js        Daily targets, area calculation, scoring, and saves
tests/
  game.test.js     Daily challenge and cutting-rule tests
  lineups.test.js   Coverage of daily and practice deals
.github/workflows/
  pages.yml        Test and deploy to GitHub Pages
```

## Check the rules

With Node.js 22 or later installed, run `node --test` from the repository root.

## Publish on GitHub Pages

1. Put the contents of this directory at the root of your repository, including `.github/`.
2. In **Settings → Pages**, choose **GitHub Actions** as the source.
3. Push to `main`, or run **Deploy Offcut to Pages** from the Actions tab. For a different deployment branch, update the branch in `.github/workflows/pages.yml`.

The workflow runs the tests and uploads the contents of `public/`. Relative asset URLs support deployment under a repository path.
