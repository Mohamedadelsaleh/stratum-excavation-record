# Working notes

## The sandbox cannot build a Next.js app

Local `npm install` in this environment resolves packages from cache in 0-4 ms each and then hangs with no output and no error. It is not the network: `npm ping` returns in 122 ms. It is file I/O over a `node_modules` directory with a few thousand small files - even `du -sh node_modules` does not return inside 45 seconds.

So for any Next.js app here, the local build is not a step we get to have. Push to GitHub, import to Vercel, and read the build log there. A real error beats a hang.

## Deploy traps

- GitHub's commit dialog does not appear in the accessibility tree. Clicking its confirm button by ref silently misses; find the button's box with a script and click by coordinate.
- Vercel's import page can create the project without a deployment and without an error. Check Settings -> Git for a connected repository, then push a commit to main to trigger the build.
- On both GitHub and Vercel, a synthetic click on some React buttons does nothing. Focusing the button and pressing Enter often works; when it does not, the page is usually failing a validation it does not display.
