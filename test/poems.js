// Good poems that should lint cleanly, to catch false alarms
export const limericks = {
  coder: `
  A coder who wanted to rhyme
  Had types check the beat all the time.
  When one foot was wrong,
  Or a line ran too long,
  The build would go red on a dime!
`,
  baker: `
  A baker who lived by the sea
  Made bread for the gulls, and for free.
  They ate every crumb,
  And each brought a chum;
  Now there's nothing left over for me.
`,
  cat: `
  There once was a cat from Peru
  Who slept in the heel of a shoe.
  He dreamed of a mouse
  In a tiny red house,
  And woke when the cobbler came through.
`,
  garden: `
  My grandmother's garden was vast,
  With flowers she planted too fast.
  The roses grew tall,
  And they swallowed the wall,
  And the gate was discovered at last.
`,
  engineer: `
  An engineer working at night
  Kept hoping the tests would come right.
  She added one space
  In a curious place,
  And the whole of the screen filled with light.
`,
  kettle: `
  A gardener dug up a kettle,
  All dented and rusty old metal.
  He gave it a shine,
  And he filled it with wine,
  And he dropped in a single red petal.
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
  // William Bellamy, collected in 1903
  kalamazoo: `
  There's a lady in Kalamazoo
  Who bites all her oysters in two;
  For she feels a misgiving,
  Should any be living,
  They'd kick up a hullabaloo.
`,
}

export const haiku = {
  compiler: `
  Red lines fade to green.
  The compiler holds its breath.
  The build passes now.
`,
  mailbox: `
  Snow on the mailbox.
  Nobody has come today
  except the brown wren.
`,
  fireEscape: `
  An old fire escape,
  two pigeons and a green plant
  watching the rain stop.
`,
  coffee: `
  Frost on the window.
  My coffee is getting cold
  while I look for words.
`,
  river: `
  Every branch is bare.
  The river keeps its own time
  under the new ice.
`,
}

// Forms with only a poem or two each. Our own unless noted.
export const others = {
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
  tanka: {
    window: `
  Steam on the window.
  I draw a small house in it
  with a crooked door.
  By the time the tea is cool
  nobody lives there but me.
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
