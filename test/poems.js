// Good poems that should lint cleanly, to catch false alarms. All are public domain,
// except where a comment says they're made up

// Limericks that never repeat a rhyming word
export const limericks = {
  // William Bellamy, collected in 1903
  kalamazoo: `
  There's a lady in Kalamazoo
  Who bites all her oysters in two;
  For she feels a misgiving,
  Should any be living,
  They'd kick up a hullabaloo.
`,
  // Edward Lear, A Book of Nonsense (1846)
  eyes: `
  There was a Young Lady whose eyes,
  Were unique as to colour and size;
  When she opened them wide,
  People all turned aside,
  And started away in surprise.
`,
  supposed: `
  There was an Old Man who supposed,
  That the street door was partially closed;
  But some very large rats,
  Ate his coats and his hats,
  While that futile old gentleman dozed.
`,
}

// Public domain classics. Many end on the word they started with, as was the fashion,
// so these are clean apart from no-repeat.
export const classics = {
  // Edward Lear, A Book of Nonsense (1846)
  beard: `
  There was an Old Man with a beard,
  Who said, "It is just as I feared!--
  Two Owls and a Hen,
  Four Larks and a Wren,
  Have all built their nests in my beard!"
`,
  chin: `
  There was a Young Lady whose chin,
  Resembled the point of a pin:
  So she had it made sharp,
  And purchased a harp,
  And played several tunes with her chin.
`,
  tree: `
  There was an Old Man in a tree,
  Who was horribly bored by a Bee;
  When they said, "Does it buzz?"
  He replied, "Yes, it does!
  "It's a regular brute of a Bee!"
`,
  habits: `
  There was an Old Person whose habits,
  Induced him to feed upon Rabbits;
  When he'd eaten eighteen,
  He turned perfectly green,
  Upon which he relinquished those habits.
`,
  nose: `
  There was an Old Man with a nose,
  Who said, "If you choose to suppose,
  That my nose is too long,
  You are certainly wrong!"
  That remarkable Man with a nose.
`,
  norway: `
  There was a Young Lady of Norway,
  Who casually sat in a doorway;
  When the door squeezed her flat,
  She exclaimed, "What of that?"
  This courageous Young Lady of Norway.
`,
  // Dayton Voorhees, Princeton Tiger (1902)
  nantucket: `
  There once was a man from Nantucket,
  Who kept all his cash in a bucket,
  But his daughter, named Nan,
  Ran away with a man,
  And as for the bucket, Nantucket.
`,
  // Anonymous, 1890s
  niger: `
  There was a Young Lady of Niger,
  Who smiled as she rode on a tiger;
  They came back from the ride
  With the lady inside,
  And the smile on the face of the tiger.
`,
  // Anonymous, collected in 1903
  lynn: `
  There was a Young Lady of Lynn
  Whose waist was so charmingly thin,
  The dressmaker needed
  A microscope, she did,
  To fit this Young Lady of Lynn.
`,
}

export const haiku = {
  // Sadakichi Hartmann, Tanka and Haikai (1916)
  petals: `
  White petals afloat
  On a winding woodland stream—
  What else is life’s dream!
`,
  butterflies: `
  Butterflies a-wing—
  Are you flowers returning
  To your branch in Spring?
`,
  // Amy Lowell, "Twenty-four Hokku on a Modern Theme" (1921)
  dawn: `
  In the ghostly dawn
  I write new words for your ears—
  Even now you sleep.
`,
  willows: `
  Love is a game—yes?
  I think it is a drowning:
  Black willows and stars.
`,
  crows: `
  Turning from the page,
  Blind with a night of labor,
  I hear morning crows.
`,
}

// Forms with only a poem or two each
export const others = {
  // Made up. The form dates from 1951, so no real one is in the public domain
  doubleDactyl: {
    dickinson: `
  Higgledy-piggledy,
  Emily Dickinson
  Stayed in her bedroom and
  Scribbled all day,

  Dashes and capitals,
  Idiosyncrasies
  Nobody published till
  She was away.
`,
  },
  // Edmund Clerihew Bentley, who invented the form, from Biography for Beginners (1905)
  clerihew: {
    wren: `
  Sir Christopher Wren
  Said, "I am going to dine with some men.
  "If anybody calls
  "Say I am designing St. Paul's."
`,
  },
  // Adelaide Crapsey, who invented the form, from Verse (1915)
  cinquain: {
    warning: `
  Just now,
  Out of the strange
  Still dusk... as strange, as still...
  A white moth flew. Why am I grown
  So cold?
`,
    triad: `
  These be
  Three silent things:
  The falling snow... the hour
  Before the dawn... the mouth of one
  Just dead.
`,
  },
  // Sadakichi Hartmann, Tanka and Haikai (1916)
  tanka: {
    grown: `
  Though love has grown cold
  The woods are bright with flowers,
  Why not as of old
  Go to the wildwood bowers
  And dream of—bygone hours!
`,
  },

  // Made up for these tests: we haven't found public domain poems in these forms
  senryu: {
    guidebook: `
  He skips the guidebook,
  then asks the whole group chat where
  the best lunch spot is.
`,
  },
  lune: {
    rain: `
  Rain taps on the roof
  all night long
  until it is snow.
`,
  },
  fib: {
    deploy: `
  Code
  runs
  at last
  on the ninth
  attempt of the night
  and nobody is there to see.
`,
  },
  nonet: {
    moving: `
  We packed the whole house in one long day,
  the plates in towels, lamps in sheets,
  and left one chair by the door
  for the last cup of tea.
  The rooms echoed back
  all that we said
  until there
  was just
  light.
`,
  },
  etheree: {
    ducks: `
  Snow
  falling
  on the pond
  makes no sound but
  the ducks look at it
  as if it had spoken
  and they were too polite to
  ask it to say that once again
  a little louder, so they float on
  nodding, and the snow keeps talking all night.
`,
  },
}
