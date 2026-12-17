# Project rules

## Poems

- **No AI-generated poems in the web app (`app/`).** Every poem it shows must be a real, published, public domain poem, copied from a source and not from memory, with its title, author, year and source link in `app/poems.js`. This covers examples, starting text and screenshots. If a form has no such poem, show no example.
- **In tests, use real public domain poems wherever possible,** especially for poems that should pass. Made-up lines are fine for negative tests, and for forms with no public domain poem. Say in a comment that they're made up.
- The same goes for the README and `examples/`: use a real poem, with credit.

`test/app.test.js` checks that app examples are credited, published before 1929, and that every one passes. If a real poem breaks a rule, first check whether the linter is wrong, such as a missing pronunciation. If it isn't, add the narrowest exception: `bends` in `app/poems.js` names one line, one rule and the words at fault. Poems with old words set `oldWords` to turn off `no-old-words`. It can't tell who wrote a poem, so check the source yourself.

## Pull requests

- **Open a pull request automatically** when work on a branch is finished, tested and pushed. Don't ask first.
- Opening one isn't approval to merge. Merging into `main` updates the live site, so ask before merging, and only merge once CI passes.
