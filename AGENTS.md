# Testing Melonbooks changes

Use the saved pages in `samples/` to reproduce issues and verify changes against
real Melonbooks markup. Choose the HTML file for the affected page and keep its
companion `_files/` directory beside it so local styles and assets resolve.

- For DOM changes, load the sample with JSDOM, run the affected module, and
  check the resulting elements and behavior.
- For visual changes, open the sample in a browser with the updated userscript
  applied and check the layout at the affected viewport sizes.
- Keep saved pages and their assets local. They may contain account information.
  For automated regression tests, use a minimal, sanitized fixture in `test/`
  so the suite also runs on a clean checkout without `samples/`.

Run `npm test` for the automated suite. After every project change, no matter how
small, run `npm run build` and `npm run check` so the distribution file is
updated and ready for manual testing.
