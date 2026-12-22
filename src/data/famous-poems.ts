// Famous poems in English, in full where they're short enough for a shelf and as a
// marked opening (or famous passage) where they're long. Every one was published before
// 1931, so it's in the public domain in the US. Texts were checked against PoetryDB and
// Wikisource. The notes are ours.
export interface FamousPoem {
  id: string;
  title: string;
  poet: string;
  year: number;
  text: string;
  excerpt?: boolean; // a passage, not the whole poem
  note: string;
}

export const famousPoems: FamousPoem[] = [
  {
    id: "shakespeare-29",
    title: "Sonnet 29",
    poet: "William Shakespeare",
    year: 1609,
    text: `When in disgrace with fortune and men's eyes
I all alone beweep my outcast state,
And trouble deaf heaven with my bootless cries,
And look upon myself, and curse my fate,
Wishing me like to one more rich in hope,
Featur'd like him, like him with friends possess'd,
Desiring this man's art, and that man's scope,
With what I most enjoy contented least;
Yet in these thoughts my self almost despising,
Haply I think on thee, and then my state,
Like to the lark at break of day arising
From sullen earth, sings hymns at heaven's gate;
For thy sweet love remember'd such wealth brings
That then I scorn to change my state with kings.`,
    note: "Twelve lines of self-pity, then one thought of someone loved, and the lark takes off. The turn is the whole trick.",
  },
  {
    id: "shakespeare-30",
    title: "Sonnet 30",
    poet: "William Shakespeare",
    year: 1609,
    text: `When to the sessions of sweet silent thought
I summon up remembrance of things past,
I sigh the lack of many a thing I sought,
And with old woes new wail my dear time's waste:
Then can I drown an eye, unused to flow,
For precious friends hid in death's dateless night,
And weep afresh love's long since cancell'd woe,
And moan the expense of many a vanish'd sight:
Then can I grieve at grievances foregone,
And heavily from woe to woe tell o'er
The sad account of fore-bemoaned moan,
Which I new pay as if not paid before.
But if the while I think on thee, dear friend,
All losses are restor'd and sorrows end.`,
    note: "Memory as a courtroom and grief as a debt paid twice. \"Remembrance of things past\" became the English title of Proust.",
  },
  {
    id: "shakespeare-55",
    title: "Sonnet 55",
    poet: "William Shakespeare",
    year: 1609,
    text: `Not marble, nor the gilded monuments
Of princes, shall outlive this powerful rhyme;
But you shall shine more bright in these contents
Than unswept stone, besmear'd with sluttish time.
When wasteful war shall statues overturn,
And broils root out the work of masonry,
Nor Mars his sword, nor war's quick fire shall burn
The living record of your memory.
'Gainst death, and all-oblivious enmity
Shall you pace forth; your praise shall still find room
Even in the eyes of all posterity
That wear this world out to the ending doom.
So, till the judgment that yourself arise,
You live in this, and dwell in lovers' eyes.`,
    note: "A bet that words outlast stone. Four hundred years later, he's winning.",
  },
  {
    id: "shakespeare-116",
    title: "Sonnet 116",
    poet: "William Shakespeare",
    year: 1609,
    text: `Let me not to the marriage of true minds
Admit impediments. Love is not love
Which alters when it alteration finds,
Or bends with the remover to remove:
O, no! it is an ever-fixed mark,
That looks on tempests and is never shaken;
It is the star to every wandering bark,
Whose worth's unknown, although his height be taken.
Love's not Time's fool, though rosy lips and cheeks
Within his bending sickle's compass come;
Love alters not with his brief hours and weeks,
But bears it out even to the edge of doom.
If this be error and upon me prov'd,
I never writ, nor no man ever lov'd.`,
    note: "Defines love by what it isn't, then stakes his whole career on it in the last couplet. Still read at weddings.",
  },
  {
    id: "shakespeare-130",
    title: "Sonnet 130",
    poet: "William Shakespeare",
    year: 1609,
    text: `My mistress' eyes are nothing like the sun;
Coral is far more red, than her lips red:
If snow be white, why then her breasts are dun;
If hairs be wires, black wires grow on her head.
I have seen roses damask'd, red and white,
But no such roses see I in her cheeks;
And in some perfumes is there more delight
Than in the breath that from my mistress reeks.
I love to hear her speak, yet well I know
That music hath a far more pleasing sound:
I grant I never saw a goddess go,
My mistress, when she walks, treads on the ground:
And yet by heaven, I think my love as rare,
As any she belied with false compare.`,
    note: "A parody of every flowery love poem of its day. Honest about her, so the love at the end sounds true.",
  },
  {
    id: "jonson-celia",
    title: "Song to Celia",
    poet: "Ben Jonson",
    year: 1616,
    text: `Drink to me only with thine eyes,
And I will pledge with mine;
Or leave a kiss but in the cup,
And I'll not look for wine.
The thirst that from the soul doth rise
Doth ask a drink divine;
But might I of Jove's nectar sup,
I would not change for thine.

I sent thee late a rosy wreath,
Not so much honouring thee
As giving it a hope, that there
It could not withered be.
But thou thereon didst only breathe,
And sent'st it back to me;
Since when it grows, and smells, I swear,
Not of itself, but thee.`,
    note: "Became one of the best-loved drinking songs in English. A toast made entirely of glances.",
  },
  {
    id: "herrick-virgins",
    title: "To the Virgins, to Make Much of Time",
    poet: "Robert Herrick",
    year: 1648,
    text: `Gather ye rosebuds while ye may,
Old time is still a-flying:
And this same flower that smiles to-day
To-morrow will be dying.

The glorious lamp of heaven, the sun,
The higher he's a-getting,
The sooner will his race be run,
And nearer he's to setting.

That age is best which is the first,
When youth and blood are warmer;
But being spent, the worse, and worst
Times still succeed the former.

Then be not coy, but use your time,
And while ye may go marry:
For having lost but once your prime
You may for ever tarry.`,
    note: "Carpe diem in English: a rose, the sun, a life, each one rising and falling a little faster.",
  },
  {
    id: "marvell-coy-mistress",
    title: "To His Coy Mistress",
    poet: "Andrew Marvell",
    year: 1681,
    excerpt: true,
    text: `But at my back I alwaies hear
Times winged Charriot hurrying near:
And yonder all before us lye
Desarts of vast Eternity.
Thy Beauty shall no more be found,
Nor, in thy marble Vault, shall sound
My ecchoing Song: then Worms shall try
That long preserv'd Virginity:
And your quaint Honour turn to dust;
And into ashes all my Lust.
The Grave's a fine and private place,
But none I think do there embrace.`,
    note: "The poem argues like a lawyer: if we had time, then no hurry; but we don't. This is the \"but\", with the original spelling.",
  },
  {
    id: "milton-blindness",
    title: "When I Consider How My Light Is Spent",
    poet: "John Milton",
    year: 1673,
    text: `When I consider how my light is spent
Ere half my days, in this dark world and wide,
And that one talent which is death to hide,
Lodg'd with me useless, though my soul more bent
To serve therewith my Maker, and present
My true account, lest He, returning, chide;
Doth God exact day-labour, light denied?
I fondly ask: but Patience, to prevent
That murmur, soon replies, God doth not need
Either man's work, or His own gifts; who best
Bear His mild yoke, they serve Him best; His state
Is kingly; thousands at His bidding speed,
And post o'er land and ocean without rest;
They also serve who only stand and wait.`,
    note: "Written after Milton went blind, years before Paradise Lost. Usually called \"On His Blindness\".",
  },
  {
    id: "pope-solitude",
    title: "Ode on Solitude",
    poet: "Alexander Pope",
    year: 1717,
    text: `Happy the man, whose wish and care
A few paternal acres bound,
Content to breathe his native air
In his own ground.

Whose herds with milk, whose fields with bread,
Whose flocks supply him with attire,
Whose trees in summer yield him shade,
In winter fire.

Blest, who can unconcern'dly find
Hours, days, and years slide soft away,
In health of body, peace of mind,
Quiet by day;

Sound sleep by night; study and ease,
Together mix'd; sweet recreation;
And innocence, which most does please,
With meditation.

Thus let me live, unseen, unknown,
Thus unlamented let me die,
Steal from the world, and not a stone
Tell where I lie.`,
    note: "Pope said he wrote it at about twelve. Every stanza ends on a short line, like a door gently closing.",
  },
  {
    id: "gray-elegy",
    title: "Elegy Written in a Country Churchyard",
    poet: "Thomas Gray",
    year: 1751,
    excerpt: true,
    text: `The curfew tolls the knell of parting day,
The lowing herd winds slowly o'er the lea,
The plowman homeward plods his weary way,
And leaves the world to darkness and to me.

Now fades the glimmering landscape on the sight,
And all the air a solemn stillness holds,
Save where the beetle wheels his droning flight,
And drowsy tinklings lull the distant folds;

Save that from yonder ivy-mantled tow'r
The moping owl does to the moon complain
Of such as, wand'ring near her secret bow'r,
Molest her ancient solitary reign.

Beneath those rugged elms, that yew-tree's shade,
Where heaves the turf in many a mould'ring heap,
Each in his narrow cell forever laid,
The rude Forefathers of the hamlet sleep.`,
    note: "An elegy for ordinary villagers nobody remembers. It gave us \"far from the madding crowd\" and \"the paths of glory lead but to the grave\".",
  },
  {
    id: "blake-london",
    title: "London",
    poet: "William Blake",
    year: 1794,
    text: `I wandered through each chartered street,
Near where the chartered Thames does flow,
A mark in every face I meet,
Marks of weakness, marks of woe.

In every cry of every man,
In every infant's cry of fear,
In every voice, in every ban,
The mind-forged manacles I hear:

How the chimney-sweeper's cry
Every blackening church appalls,
And the hapless soldier's sigh
Runs in blood down palace-walls.

But most, through midnight streets I hear
How the youthful harlot's curse
Blasts the new-born infant's tear,
And blights with plagues the marriage-hearse.`,
    note: "A walk through a city where everything is owned. \"Mind-forged manacles\": the chains people build in their own heads.",
  },
  {
    id: "blake-lamb",
    title: "The Lamb",
    poet: "William Blake",
    year: 1789,
    text: `Little Lamb, who made thee?
Dost thou know who made thee,
Gave thee life, and bid thee feed
By the stream and o'er the mead;
Gave thee clothing of delight,
Softest clothing, woolly, bright;
Gave thee such a tender voice,
Making all the vales rejoice?
Little Lamb, who made thee?
Dost thou know who made thee?

Little Lamb, I'll tell thee;
Little Lamb, I'll tell thee:
He is called by thy name,
For He calls Himself a Lamb.
He is meek, and He is mild,
He became a little child.
I a child, and thou a lamb,
We are called by His name.
Little Lamb, God bless thee!
Little Lamb, God bless thee!`,
    note: "The innocent twin of The Tyger. Read them side by side: the same question, asked of a lamb and of a beast.",
  },
  {
    id: "blake-sick-rose",
    title: "The Sick Rose",
    poet: "William Blake",
    year: 1794,
    text: `O rose, thou art sick!
The invisible worm,
That flies in the night,
In the howling storm,

Has found out thy bed
Of crimson joy,
And his dark secret love
Does thy life destroy.`,
    note: "Eight lines, thirty-four words, and critics have argued for two centuries about what the worm is.",
  },
  {
    id: "wordsworth-daffodils",
    title: "I Wandered Lonely as a Cloud",
    poet: "William Wordsworth",
    year: 1807,
    text: `I wandered lonely as a cloud
That floats on high o'er vales and hills,
When all at once I saw a crowd,
A host, of golden daffodils;
Beside the lake, beneath the trees,
Fluttering and dancing in the breeze.

Continuous as the stars that shine
And twinkle on the milky way,
They stretched in never-ending line
Along the margin of a bay:
Ten thousand saw I at a glance,
Tossing their heads in sprightly dance.

The waves beside them danced, but they
Out-did the sparkling leaves in glee;
A poet could not be but gay,
In such a jocund company!
I gazed, and gazed, but little thought
What wealth the show to me had brought:

For oft, when on my couch I lie
In vacant or in pensive mood,
They flash upon that inward eye
Which is the bliss of solitude;
And then my heart with pleasure fills,
And dances with the daffodils.`,
    note: "Based on a walk with his sister Dorothy, whose journal described the flowers first. The last stanza is the point: a memory you can live on.",
  },
  {
    id: "wordsworth-world",
    title: "The World Is Too Much with Us",
    poet: "William Wordsworth",
    year: 1807,
    text: `The world is too much with us; late and soon,
Getting and spending, we lay waste our powers;
Little we see in Nature that is ours;
We have given our hearts away, a sordid boon!
This sea, that bares her bosom to the moon,
The winds that will be howling at all hours,
And are up-gathered now like sleeping flowers;
For this, for everything, we are out of tune;
It moves us not. Great God! I'd rather be
A pagan, suckled in a creed outworn;
So might I, standing on this pleasant lea,
Have glimpses that would make me less forlorn;
Have sight of Proteus, rising from the sea,
Or hear old Triton blow his wreathèd horn.`,
    note: "A complaint about being too busy to feel anything, written two hundred years before phones.",
  },
  {
    id: "wordsworth-westminster",
    title: "Composed upon Westminster Bridge",
    poet: "William Wordsworth",
    year: 1807,
    text: `Earth has not any thing to shew more fair:
Dull would he be of soul who could pass by
A sight so touching in its majesty:
This City now doth like a garment wear
The beauty of the morning; silent, bare,
Ships, towers, domes, theatres, and temples lie
Open unto the fields, and to the sky;
All bright and glittering in the smokeless air.
Never did sun more beautifully steep
In his first splendour valley, rock, or hill;
Ne'er saw I, never felt, a calm so deep!
The river glideth at his own sweet will:
Dear God! the very houses seem asleep;
And all that mighty heart is lying still!`,
    note: "The nature poet, stunned by a city at dawn before anyone is awake. September 3, 1802.",
  },
  {
    id: "coleridge-kubla",
    title: "Kubla Khan",
    poet: "Samuel Taylor Coleridge",
    year: 1816,
    excerpt: true,
    text: `In Xanadu did Kubla Khan
A stately pleasure-dome decree:
Where Alph, the sacred river, ran
Through caverns measureless to man
Down to a sunless sea.
So twice five miles of fertile ground
With walls and towers were girdled round;
And there were gardens bright with sinuous rills,
Where blossomed many an incense-bearing tree;
And here were forests ancient as the hills,
Enfolding sunny spots of greenery.`,
    note: "Coleridge said it came to him whole in a dream, and a visitor \"from Porlock\" interrupted him while he wrote it down. The rest was gone.",
  },
  {
    id: "byron-she-walks",
    title: "She Walks in Beauty",
    poet: "Lord Byron",
    year: 1815,
    text: `She walks in beauty, like the night
Of cloudless climes and starry skies;
And all that's best of dark and bright
Meet in her aspect and her eyes:
Thus mellowed to that tender light
Which heaven to gaudy day denies.

One shade the more, one ray the less,
Had half impaired the nameless grace
Which waves in every raven tress,
Or softly lightens o'er her face;
Where thoughts serenely sweet express
How pure, how dear their dwelling-place.

And on that cheek, and o'er that brow,
So soft, so calm, yet eloquent,
The smiles that win, the tints that glow,
But tell of days in goodness spent,
A mind at peace with all below,
A heart whose love is innocent!`,
    note: "Reportedly written the morning after Byron saw his cousin by marriage at a party, in a black mourning dress with spangles.",
  },
  {
    id: "byron-parted",
    title: "When We Two Parted",
    poet: "Lord Byron",
    year: 1816,
    text: `When we two parted
In silence and tears,
Half broken-hearted
To sever for years,
Pale grew thy cheek and cold,
Colder thy kiss;
Truly that hour foretold
Sorrow to this.

The dew of the morning
Sunk chill on my brow;
It felt like the warning
Of what I feel now.
Thy vows are all broken,
And light is thy fame:
I hear thy name spoken,
And share in its shame.

They name thee before me,
A knell to mine ear;
A shudder comes o'er me,
Why wert thou so dear?
They know not I knew thee,
Who knew thee too well:
Long, long shall I rue thee,
Too deeply to tell.

In secret we met,
In silence I grieve,
That thy heart could forget,
Thy spirit deceive.
If I should meet thee
After long years,
How should I greet thee?
With silence and tears.`,
    note: "A secret affair, ended. It begins and ends with the same words, \"silence and tears\", like a door shutting on a loop.",
  },
  {
    id: "byron-sennacherib",
    title: "The Destruction of Sennacherib",
    poet: "Lord Byron",
    year: 1815,
    text: `The Assyrian came down like the wolf on the fold,
And his cohorts were gleaming in purple and gold;
And the sheen of their spears was like stars on the sea,
When the blue wave rolls nightly on deep Galilee.

Like the leaves of the forest when Summer is green,
That host with their banners at sunset were seen:
Like the leaves of the forest when Autumn hath blown,
That host on the morrow lay withered and strown.

For the Angel of Death spread his wings on the blast,
And breathed in the face of the foe as he passed;
And the eyes of the sleepers waxed deadly and chill,
And their hearts but once heaved, and for ever grew still!

And there lay the steed with his nostril all wide,
But through it there rolled not the breath of his pride;
And the foam of his gasping lay white on the turf,
And cold as the spray of the rock-beating surf.

And there lay the rider distorted and pale,
With the dew on his brow, and the rust on his mail:
And the tents were all silent, the banners alone,
The lances unlifted, the trumpet unblown.

And the widows of Ashur are loud in their wail,
And the idols are broke in the temple of Baal;
And the might of the Gentile, unsmote by the sword,
Hath melted like snow in the glance of the Lord!`,
    note: "Listen to the rhythm: da-da-DUM, da-da-DUM, the sound of galloping horses, until it all stops.",
  },
  {
    id: "byron-roving",
    title: "So We'll Go No More a-Roving",
    poet: "Lord Byron",
    year: 1817,
    text: `So we'll go no more a-roving
So late into the night,
Though the heart be still as loving,
And the moon be still as bright.

For the sword outwears its sheath,
And the soul wears out the breast,
And the heart must pause to breathe,
And Love itself have rest.

Though the night was made for loving,
And the day returns too soon,
Yet we'll go no more a-roving
By the light of the moon.`,
    note: "Written in a letter after weeks of carnival in Venice, when Byron was twenty-nine and already tired.",
  },
  {
    id: "shelley-loves-philosophy",
    title: "Love's Philosophy",
    poet: "Percy Bysshe Shelley",
    year: 1819,
    text: `The fountains mingle with the river
And the rivers with the Ocean,
The winds of Heaven mix for ever
With a sweet emotion;
Nothing in the world is single;
All things by a law divine
In one spirit meet and mingle.
Why not I with thine?

See the mountains kiss high Heaven
And the waves clasp one another;
No sister-flower would be forgiven
If it disdained its brother;
And the sunlight clasps the earth
And the moonbeams kiss the sea:
What is all this sweet work worth
If thou kiss not me?`,
    note: "A pick-up line dressed as natural science: everything in nature joins, so why not us?",
  },
  {
    id: "shelley-music",
    title: "Music, When Soft Voices Die",
    poet: "Percy Bysshe Shelley",
    year: 1824,
    text: `Music, when soft voices die,
Vibrates in the memory;
Odours, when sweet violets sicken,
Live within the sense they quicken.

Rose leaves, when the rose is dead,
Are heaped for the beloved's bed;
And so thy thoughts, when thou art gone,
Love itself shall slumber on.`,
    note: "Published after Shelley drowned. Things go on existing in the senses they touched.",
  },
  {
    id: "keats-bright-star",
    title: "Bright Star",
    poet: "John Keats",
    year: 1838,
    text: `Bright star, would I were steadfast as thou art,
Not in lone splendour hung aloft the night
And watching, with eternal lids apart,
Like nature's patient, sleepless Eremite,
The moving waters at their priestlike task
Of pure ablution round earth's human shores,
Or gazing on the new soft-fallen mask
Of snow upon the mountains and the moors;
No, yet still steadfast, still unchangeable,
Pillow'd upon my fair love's ripening breast,
To feel for ever its soft fall and swell,
Awake for ever in a sweet unrest,
Still, still to hear her tender-taken breath,
And so live ever, or else swoon to death.`,
    note: "Keats wants the star's permanence but not its loneliness. Written for Fanny Brawne, who he never got to marry.",
  },
  {
    id: "keats-chapman",
    title: "On First Looking into Chapman's Homer",
    poet: "John Keats",
    year: 1816,
    text: `Much have I travell'd in the realms of gold,
And many goodly states and kingdoms seen;
Round many western islands have I been
Which bards in fealty to Apollo hold.
Oft of one wide expanse had I been told
That deep-brow'd Homer ruled as his demesne;
Yet did I never breathe its pure serene
Till I heard Chapman speak out loud and bold:
Then felt I like some watcher of the skies
When a new planet swims into his ken;
Or like stout Cortez when with eagle eyes
He star'd at the Pacific, and all his men
Look'd at each other with a wild surmise,
Silent, upon a peak in Darien.`,
    note: "Written at dawn after staying up all night reading Homer with a friend. (It was Balboa, not Cortez. Nobody minds.)",
  },
  {
    id: "keats-grecian-urn",
    title: "Ode on a Grecian Urn",
    poet: "John Keats",
    year: 1819,
    excerpt: true,
    text: `Thou still unravish'd bride of quietness,
Thou foster-child of silence and slow time,
Sylvan historian, who canst thus express
A flowery tale more sweetly than our rhyme:
What leaf-fring'd legend haunts about thy shape
Of deities or mortals, or of both,
In Tempe or the dales of Arcady?
What men or gods are these? What maidens loth?
What mad pursuit? What struggle to escape?
What pipes and timbrels? What wild ecstasy?

Heard melodies are sweet, but those unheard
Are sweeter; therefore, ye soft pipes, play on;
Not to the sensual ear, but, more endear'd,
Pipe to the spirit ditties of no tone:
Fair youth, beneath the trees, thou canst not leave
Thy song, nor ever can those trees be bare;
Bold Lover, never, never canst thou kiss,
Though winning near the goal yet, do not grieve;
She cannot fade, though thou hast not thy bliss,
For ever wilt thou love, and she be fair!`,
    note: "Painted lovers who will never kiss, and never stop wanting to. It ends on \"Beauty is truth, truth beauty\".",
  },
  {
    id: "longfellow-psalm",
    title: "A Psalm of Life",
    poet: "Henry Wadsworth Longfellow",
    year: 1838,
    excerpt: true,
    text: `Tell me not, in mournful numbers,
Life is but an empty dream!
For the soul is dead that slumbers,
And things are not what they seem.

Life is real! Life is earnest!
And the grave is not its goal;
Dust thou art, to dust returnest,
Was not spoken of the soul.

Not enjoyment, and not sorrow,
Is our destined end or way;
But to act, that each to-morrow
Find us farther than to-day.

Art is long, and Time is fleeting,
And our hearts, though stout and brave,
Still, like muffled drums, are beating
Funeral marches to the grave.`,
    note: "One of the most quoted poems of the 1800s, a pep talk with a drumbeat. It later leaves \"footprints on the sands of time\".",
  },
  {
    id: "emerson-concord",
    title: "Concord Hymn",
    poet: "Ralph Waldo Emerson",
    year: 1837,
    text: `By the rude bridge that arched the flood,
Their flag to April's breeze unfurled,
Here once the embattled farmers stood
And fired the shot heard round the world.

The foe long since in silence slept;
Alike the conqueror silent sleeps;
And Time the ruined bridge has swept
Down the dark stream which seaward creeps.

On this green bank, by this soft stream,
We set to-day a votive stone;
That memory may their deed redeem,
When, like our sires, our sons are gone.

Spirit, that made those heroes dare
To die, and leave their children free,
Bid Time and Nature gently spare
The shaft we raise to them and thee.`,
    note: "Sung at the battle monument in Concord on July 4, 1837. \"The shot heard round the world\" comes from here.",
  },
  {
    id: "tennyson-ulysses",
    title: "Ulysses",
    poet: "Alfred, Lord Tennyson",
    year: 1842,
    excerpt: true,
    text: `Tho' much is taken, much abides; and tho'
We are not now that strength which in old days
Moved earth and heaven, that which we are, we are;
One equal temper of heroic hearts,
Made weak by time and fate, but strong in will
To strive, to seek, to find, and not to yield.`,
    note: "Old Ulysses, home from his wars and bored, decides to sail again. Tennyson wrote it after his best friend died, to keep himself going.",
  },
  {
    id: "tennyson-crossing-the-bar",
    title: "Crossing the Bar",
    poet: "Alfred, Lord Tennyson",
    year: 1889,
    text: `Sunset and evening star,
And one clear call for me!
And may there be no moaning of the bar,
When I put out to sea,

But such a tide as moving seems asleep,
Too full for sound and foam,
When that which drew from out the boundless deep
Turns again home.

Twilight and evening bell,
And after that the dark!
And may there be no sadness of farewell,
When I embark;

For tho' from out our bourne of Time and Place
The flood may bear me far,
I hope to see my Pilot face to face
When I have crost the bar.`,
    note: "Written at eighty, in twenty minutes, on a ferry. Tennyson asked that it always be printed last in his collected poems.",
  },
  {
    id: "tennyson-light-brigade",
    title: "The Charge of the Light Brigade",
    poet: "Alfred, Lord Tennyson",
    year: 1854,
    excerpt: true,
    text: `Half a league, half a league,
Half a league onward,
All in the valley of Death
Rode the six hundred.
"Forward, the Light Brigade!
Charge for the guns!" he said:
Into the valley of Death
Rode the six hundred.

"Forward, the Light Brigade!"
Was there a man dismay'd?
Not tho' the soldier knew
Some one had blunder'd:
Theirs not to make reply,
Theirs not to reason why,
Theirs but to do and die:
Into the valley of Death
Rode the six hundred.`,
    note: "Written within weeks of a cavalry charge in the Crimean War that went the wrong way on a mistaken order.",
  },
  {
    id: "browning-home-thoughts",
    title: "Home-Thoughts, from Abroad",
    poet: "Robert Browning",
    year: 1845,
    text: `Oh, to be in England
Now that April's there,
And whoever wakes in England
Sees, some morning, unaware,
That the lowest boughs and the brushwood sheaf
Round the elm-tree bole are in tiny leaf,
While the chaffinch sings on the orchard bough
In England, now!

And after April, when May follows,
And the white-throat builds, and all the swallows!
Hark, where my blossomed pear tree in the hedge
Leans to the field and scatters on the clover
Blossoms and dewdrops, at the bent spray's edge,
That's the wise thrush; he sings each song twice over,
Lest you should think he never could recapture
The first fine careless rapture!
And though the fields look rough with hoary dew,
All will be gay when noontide wakes anew
The buttercups, the little children's dower,
Far brighter than this gaudy melon-flower!`,
    note: "Homesick in Italy. The last line turns on the Italian flower in front of him: pretty, but not home.",
  },
  {
    id: "poe-annabel-lee",
    title: "Annabel Lee",
    poet: "Edgar Allan Poe",
    year: 1849,
    excerpt: true,
    text: `It was many and many a year ago,
In a kingdom by the sea,
That a maiden there lived whom you may know
By the name of Annabel Lee;
And this maiden she lived with no other thought
Than to love and be loved by me.

I was a child and she was a child,
In this kingdom by the sea:
But we loved with a love that was more than love,
I and my Annabel Lee;
With a love that the winged seraphs of heaven
Coveted her and me.

And this was the reason that, long ago,
In this kingdom by the sea,
A wind blew out of a cloud, chilling
My beautiful Annabel Lee;
So that her highborn kinsmen came
And bore her away from me,
To shut her up in a sepulchre
In this kingdom by the sea.`,
    note: "The last poem Poe finished, published two days after he died. A love story told like a lullaby.",
  },
  {
    id: "poe-dream",
    title: "A Dream Within a Dream",
    poet: "Edgar Allan Poe",
    year: 1849,
    text: `Take this kiss upon the brow!
And, in parting from you now,
Thus much let me avow:
You are not wrong, who deem
That my days have been a dream;
Yet if hope has flown away
In a night, or in a day,
In a vision, or in none,
Is it therefore the less gone?
All that we see or seem
Is but a dream within a dream.

I stand amid the roar
Of a surf-tormented shore,
And I hold within my hand
Grains of the golden sand;
How few! yet how they creep
Through my fingers to the deep,
While I weep, while I weep!
O God! can I not grasp
Them with a tighter clasp?
O God! can I not save
One from the pitiless wave?
Is all that we see or seem
But a dream within a dream?`,
    note: "Sand through the fingers: the oldest image for time, made desperate.",
  },
  {
    id: "poe-eldorado",
    title: "Eldorado",
    poet: "Edgar Allan Poe",
    year: 1849,
    text: `Gaily bedight,
A gallant knight,
In sunshine and in shadow,
Had journeyed long,
Singing a song,
In search of Eldorado.

But he grew old,
This knight so bold,
And o'er his heart a shadow
Fell as he found
No spot of ground
That looked like Eldorado.

And, as his strength
Failed him at length,
He met a pilgrim shadow;
"Shadow," said he,
"Where can it be,
This land of Eldorado?"

"Over the Mountains
Of the Moon,
Down the Valley of the Shadow,
Ride, boldly ride,"
The shade replied,
"If you seek for Eldorado!"`,
    note: "Written during the California Gold Rush. Watch the word \"shadow\" change meaning in every stanza.",
  },
  {
    id: "poe-to-helen",
    title: "To Helen",
    poet: "Edgar Allan Poe",
    year: 1831,
    text: `Helen, thy beauty is to me
Like those Nicean barks of yore,
That gently, o'er a perfumed sea,
The weary, wayworn wanderer bore
To his own native shore.

On desperate seas long wont to roam,
Thy hyacinth hair, thy classic face,
Thy Naiad airs have brought me home
To the glory that was Greece,
And the grandeur that was Rome.

Lo! in yon brilliant window niche
How statue-like I see thee stand,
The agate lamp within thy hand!
Ah, Psyche, from the regions which
Are Holy Land!`,
    note: "Poe said it was for the mother of a school friend, who was kind to him when he was fourteen.",
  },
  {
    id: "bronte-no-coward-soul",
    title: "No Coward Soul Is Mine",
    poet: "Emily Brontë",
    year: 1850,
    text: `No coward soul is mine,
No trembler in the world's storm-troubled sphere:
I see Heaven's glories shine,
And faith shines equal, arming me from fear.

O God within my breast,
Almighty, ever-present Deity!
Life, that in me has rest,
As I, undying Life, have power in Thee!

Vain are the thousand creeds
That move men's hearts: unutterably vain;
Worthless as withered weeds,
Or idle froth amid the boundless main,

To waken doubt in one
Holding so fast by Thine infinity;
So surely anchored on
The stedfast rock of immortality.

With wide-embracing love
Thy spirit animates eternal years,
Pervades and broods above,
Changes, sustains, dissolves, creates, and rears.

Though earth and man were gone,
And suns and universes ceased to be,
And Thou were left alone,
Every existence would exist in Thee.

There is not room for Death,
Nor atom that his might could render void:
Thou, Thou art Being and Breath,
And what Thou art may never be destroyed.`,
    note: "Her sister Charlotte called these the last lines Emily ever wrote. The author of Wuthering Heights, completely unafraid.",
  },
  {
    id: "whitman-captain",
    title: "O Captain! My Captain!",
    poet: "Walt Whitman",
    year: 1865,
    text: `O Captain! my Captain! our fearful trip is done,
The ship has weather'd every rack, the prize we sought is won,
The port is near, the bells I hear, the people all exulting,
While follow eyes the steady keel, the vessel grim and daring;
But O heart! heart! heart!
O the bleeding drops of red,
Where on the deck my Captain lies,
Fallen cold and dead.

O Captain! my Captain! rise up and hear the bells;
Rise up, for you the flag is flung, for you the bugle trills,
For you bouquets and ribbon'd wreaths, for you the shores a-crowding,
For you they call, the swaying mass, their eager faces turning;
Here Captain! dear father!
This arm beneath your head!
It is some dream that on the deck
You've fallen cold and dead.

My Captain does not answer, his lips are pale and still,
My father does not feel my arm, he has no pulse nor will,
The ship is anchor'd safe and sound, its voyage closed and done,
From fearful trip the victor ship comes in with object won;
Exult O shores, and ring O bells!
But I with mournful tread,
Walk the deck my Captain lies,
Fallen cold and dead.`,
    note: "For Abraham Lincoln, shot as the Civil War ended. The ship is the country; the captain never sees port.",
  },
  {
    id: "whitman-astronomer",
    title: "When I Heard the Learn'd Astronomer",
    poet: "Walt Whitman",
    year: 1865,
    text: `When I heard the learn'd astronomer,
When the proofs, the figures, were ranged in columns before me,
When I was shown the charts and diagrams, to add, divide, and measure them,
When I sitting heard the astronomer where he lectured with much applause in the lecture-room,
How soon unaccountable I became tired and sick,
Till rising and gliding out I wander'd off by myself,
In the mystical moist night-air, and from time to time,
Look'd up in perfect silence at the stars.`,
    note: "One long sentence that gets longer and more tired, then walks outside. The poem is built like the escape it describes.",
  },
  {
    id: "arnold-dover-beach",
    title: "Dover Beach",
    poet: "Matthew Arnold",
    year: 1867,
    excerpt: true,
    text: `Ah, love, let us be true
To one another! for the world, which seems
To lie before us like a land of dreams,
So various, so beautiful, so new,
Hath really neither joy, nor love, nor light,
Nor certitude, nor peace, nor help for pain;
And we are here as on a darkling plain
Swept with confused alarms of struggle and flight,
Where ignorant armies clash by night.`,
    note: "Faith is ebbing out like the tide, so the only thing left is two people being true to each other. Probably written on his honeymoon.",
  },
  {
    id: "rossetti-remember",
    title: "Remember",
    poet: "Christina Rossetti",
    year: 1862,
    text: `Remember me when I am gone away,
Gone far away into the silent land;
When you can no more hold me by the hand,
Nor I half turn to go yet turning stay.
Remember me when no more day by day
You tell me of our future that you planned:
Only remember me; you understand
It will be late to counsel then or pray.
Yet if you should forget me for a while
And afterwards remember, do not grieve:
For if the darkness and corruption leave
A vestige of the thoughts that once I had,
Better by far you should forget and smile
Than that you should remember and be sad.`,
    note: "Eight lines asking to be remembered, then six letting him off the hook. The generosity is the surprise.",
  },
  {
    id: "dickinson-because",
    title: "Because I could not stop for Death",
    poet: "Emily Dickinson",
    year: 1890,
    text: `Because I could not stop for Death,
He kindly stopped for me;
The carriage held but just ourselves
And Immortality.

We slowly drove, he knew no haste,
And I had put away
My labor, and my leisure too,
For his civility.

We passed the school where children played,
Their lessons scarcely done;
We passed the fields of gazing grain,
We passed the setting sun.

We paused before a house that seemed
A swelling of the ground;
The roof was scarcely visible,
The cornice but a mound.

Since then 't is centuries; but each
Feels shorter than the day
I first surmised the horses' heads
Were toward eternity.`,
    note: "Death as a polite gentleman caller taking her for a drive. The \"house\" is a grave.",
  },
  {
    id: "dickinson-funeral",
    title: "I felt a Funeral, in my Brain",
    poet: "Emily Dickinson",
    year: 1896,
    text: `I felt a funeral in my brain,
And mourners, to and fro,
Kept treading, treading, till it seemed
That sense was breaking through.

And when they all were seated,
A service like a drum
Kept beating, beating, till I thought
My mind was going numb.

And then I heard them lift a box,
And creak across my soul
With those same boots of lead, again.
Then space began to toll

As all the heavens were a bell,
And Being but an ear,
And I and silence some strange race,
Wrecked, solitary, here.`,
    note: "A breakdown described from the inside, as a funeral you can hear but not see. The repeated words are the drumbeat.",
  },
  {
    id: "dickinson-wild-nights",
    title: "Wild nights! Wild nights!",
    poet: "Emily Dickinson",
    year: 1891,
    text: `Wild nights! Wild nights!
Were I with thee,
Wild nights should be
Our luxury!

Futile the winds
To a heart in port,
Done with the compass,
Done with the chart.

Rowing in Eden!
Ah! the sea!
Might I but moor
To-night in thee!`,
    note: "Her first editor worried it was too passionate to print. A heart that has found its harbor doesn't need a map.",
  },
  {
    id: "dickinson-success",
    title: "Success is counted sweetest",
    poet: "Emily Dickinson",
    year: 1864,
    text: `Success is counted sweetest
By those who ne'er succeed.
To comprehend a nectar
Requires sorest need.

Not one of all the purple host
Who took the flag to-day
Can tell the definition,
So clear, of victory,

As he, defeated, dying,
On whose forbidden ear
The distant strains of triumph
Break, agonized and clear!`,
    note: "Only the loser truly knows what winning means. One of the few poems printed in her lifetime, without her name.",
  },
  {
    id: "dickinson-much-madness",
    title: "Much Madness is divinest Sense",
    poet: "Emily Dickinson",
    year: 1890,
    text: `Much madness is divinest sense
To a discerning eye;
Much sense the starkest madness.
'T is the majority
In this, as all, prevails.
Assent, and you are sane;
Demur, you're straightway dangerous,
And handled with a chain.`,
    note: "Who decides who's crazy? The crowd. Eight lines on conformity, from a woman her town called odd.",
  },
  {
    id: "dickinson-life-closed-twice",
    title: "My life closed twice before its close",
    poet: "Emily Dickinson",
    year: 1896,
    text: `My life closed twice before its close;
It yet remains to see
If Immortality unveil
A third event to me,

So huge, so hopeless to conceive,
As these that twice befell.
Parting is all we know of heaven,
And all we need of hell.`,
    note: "Two losses so big they felt like dying. The last two lines are among the most quoted she ever wrote.",
  },
  {
    id: "hopkins-grandeur",
    title: "God's Grandeur",
    poet: "Gerard Manley Hopkins",
    year: 1918,
    text: `The world is charged with the grandeur of God.
It will flame out, like shining from shook foil;
It gathers to a greatness, like the ooze of oil
Crushed. Why do men then now not reck his rod?
Generations have trod, have trod, have trod;
And all is seared with trade; bleared, smeared with toil;
And wears man's smudge and shares man's smell: the soil
Is bare now, nor can foot feel, being shod.
And for all this, nature is never spent;
There lives the dearest freshness deep down things;
And though the last lights off the black West went
Oh, morning, at the brown brink eastward, springs,
Because the Holy Ghost over the bent
World broods with warm breast and with ah! bright wings.`,
    note: "Written in 1877, printed thirty years after Hopkins died. \"Have trod, have trod, have trod\": you can hear the boots.",
  },
  {
    id: "hopkins-spring-and-fall",
    title: "Spring and Fall",
    poet: "Gerard Manley Hopkins",
    year: 1918,
    text: `Margaret, are you grieving
Over Goldengrove unleaving?
Leaves, like the things of man, you
With your fresh thoughts care for, can you?
Ah! as the heart grows older
It will come to such sights colder
By and by, nor spare a sigh
Though worlds of wanwood leafmeal lie;
And yet you wíll weep and know why.
Now no matter, child, the name:
Sorrow's springs are the same.
Nor mouth had, no nor mind, expressed
What héart héard of, ghóst guéssed:
It is the blight man was born for,
It is Margaret you mourn for.`,
    note: "A child crying over falling leaves. The accents are Hopkins's own, marking where to lean on a word.",
  },
  {
    id: "lazarus-new-colossus",
    title: "The New Colossus",
    poet: "Emma Lazarus",
    year: 1883,
    text: `Not like the brazen giant of Greek fame,
With conquering limbs astride from land to land;
Here at our sea-washed, sunset gates shall stand
A mighty woman with a torch, whose flame
Is the imprisoned lightning, and her name
Mother of Exiles. From her beacon-hand
Glows world-wide welcome; her mild eyes command
The air-bridged harbor that twin cities frame.
"Keep, ancient lands, your storied pomp!" cries she
With silent lips. "Give me your tired, your poor,
Your huddled masses yearning to breathe free,
The wretched refuse of your teeming shore.
Send these, the homeless, tempest-tost to me,
I lift my lamp beside the golden door!"`,
    note: "Written to raise money for the Statue of Liberty's pedestal. It's now on a plaque inside it.",
  },
  {
    id: "wilcox-solitude",
    title: "Solitude",
    poet: "Ella Wheeler Wilcox",
    year: 1883,
    text: `Laugh, and the world laughs with you;
Weep, and you weep alone,
For the sad old earth must borrow its mirth,
But has trouble enough of its own.
Sing, and the hills will answer;
Sigh, it is lost on the air,
The echoes bound to a joyful sound,
But shrink from voicing care.

Rejoice, and men will seek you;
Grieve, and they turn and go.
They want full measure of all your pleasure,
But they do not need your woe.
Be glad, and your friends are many;
Be sad, and you lose them all,
There are none to decline your nectar'd wine,
But alone you must drink life's gall.

Feast, and your halls are crowded;
Fast, and the world goes by.
Succeed and give, and it helps you live,
But no man can help you die.
There is room in the halls of pleasure
For a large and lordly train,
But one by one we must all file on
Through the narrow aisles of pain.`,
    note: "Inspired by a young widow Wilcox met on a train. The first two lines became a proverb most people don't know is a poem.",
  },
  {
    id: "stevenson-requiem",
    title: "Requiem",
    poet: "Robert Louis Stevenson",
    year: 1887,
    text: `Under the wide and starry sky,
Dig the grave and let me lie.
Glad did I live and gladly die,
And I laid me down with a will.

This be the verse you grave for me:
Here he lies where he longed to be;
Home is the sailor, home from sea,
And the hunter home from the hill.`,
    note: "The author of Treasure Island wrote his own epitaph. It's carved on his grave on a hilltop in Samoa.",
  },
  {
    id: "henley-invictus",
    title: "Invictus",
    poet: "William Ernest Henley",
    year: 1888,
    text: `Out of the night that covers me,
Black as the pit from pole to pole,
I thank whatever gods may be
For my unconquerable soul.

In the fell clutch of circumstance
I have not winced nor cried aloud.
Under the bludgeonings of chance
My head is bloody, but unbow'd.

Beyond this place of wrath and tears
Looms but the Horror of the shade,
And yet the menace of the years
Finds and shall find me unafraid.

It matters not how strait the gate,
How charged with punishments the scroll,
I am the master of my fate:
I am the captain of my soul.`,
    note: "Written from a hospital bed after losing a leg to tuberculosis. Nelson Mandela recited it to fellow prisoners on Robben Island.",
  },
  {
    id: "housman-athlete",
    title: "To an Athlete Dying Young",
    poet: "A. E. Housman",
    year: 1896,
    text: `The time you won your town the race
We chaired you through the market-place;
Man and boy stood cheering by,
And home we brought you shoulder-high.

To-day, the road all runners come,
Shoulder-high we bring you home,
And set you at your threshold down,
Townsman of a stiller town.

Smart lad, to slip betimes away
From fields where glory does not stay,
And early though the laurel grows
It withers quicker than the rose.

Eyes the shady night has shut
Cannot see the record cut,
And silence sounds no worse than cheers
After earth has stopped the ears:

Now you will not swell the rout
Of lads that wore their honours out,
Runners whom renown outran
And the name died before the man.

So set, before its echoes fade,
The fleet foot on the sill of shade,
And hold to the low lintel up
The still-defended challenge-cup.

And round that early-laurelled head
Will flock to gaze the strengthless dead,
And find unwithered on its curls
The garland briefer than a girl's.`,
    note: "Carried on shoulders twice: once as a winner, once in a coffin. A hard look at fame that fades before the man does.",
  },
  {
    id: "dunbar-mask",
    title: "We Wear the Mask",
    poet: "Paul Laurence Dunbar",
    year: 1896,
    text: `We wear the mask that grins and lies,
It hides our cheeks and shades our eyes,
This debt we pay to human guile;
With torn and bleeding hearts we smile,
And mouth with myriad subtleties.

Why should the world be over-wise,
In counting all our tears and sighs?
Nay, let them only see us, while
We wear the mask.

We smile, but, O great Christ, our cries
To thee from tortured souls arise.
We sing, but oh the clay is vile
Beneath our feet, and long the mile;
But let the world dream otherwise,
We wear the mask!`,
    note: "Black life in America after Reconstruction, behind the smile the world demanded. Only two rhyme sounds the whole way through.",
  },
  {
    id: "dunbar-sympathy",
    title: "Sympathy",
    poet: "Paul Laurence Dunbar",
    year: 1899,
    text: `I know what the caged bird feels, alas!
When the sun is bright on the upland slopes;
When the wind stirs soft through the springing grass,
And the river flows like a stream of glass;
When the first bird sings and the first bud opes,
And the faint perfume from its chalice steals,
I know what the caged bird feels!

I know why the caged bird beats his wing
Till its blood is red on the cruel bars;
For he must fly back to his perch and cling
When he fain would be on the bough a-swing;
And a pain still throbs in the old, old scars
And they pulse again with a keener sting,
I know why he beats his wing!

I know why the caged bird sings, ah me,
When his wing is bruised and his bosom sore,
When he beats his bars and he would be free;
It is not a carol of joy or glee,
But a prayer that he sends from his heart's deep core,
But a plea, that upward to Heaven he flings,
I know why the caged bird sings!`,
    note: "Maya Angelou took the title of her memoir from the last line.",
  },
  {
    id: "hardy-darkling-thrush",
    title: "The Darkling Thrush",
    poet: "Thomas Hardy",
    year: 1900,
    text: `I leant upon a coppice gate
When Frost was spectre-gray,
And Winter's dregs made desolate
The weakening eye of day.
The tangled bine-stems scored the sky
Like strings of broken lyres,
And all mankind that haunted nigh
Had sought their household fires.

The land's sharp features seemed to be
The Century's corpse outleant,
His crypt the cloudy canopy,
The wind his death-lament.
The ancient pulse of germ and birth
Was shrunken hard and dry,
And every spirit upon earth
Seemed fervorless as I.

At once a voice arose among
The bleak twigs overhead
In a full-hearted evensong
Of joy illimited;
An aged thrush, frail, gaunt, and small,
In blast-beruffled plume,
Had chosen thus to fling his soul
Upon the growing gloom.

So little cause for carolings
Of such ecstatic sound
Was written on terrestrial things
Afar or nigh around,
That I could think there trembled through
His happy good-night air
Some blessed Hope, whereof he knew
And I was unaware.`,
    note: "Dated the last day of the 1800s. The whole century lies dead in the landscape, and one scruffy old bird sings anyway.",
  },
  {
    id: "kipling-if",
    title: "If—",
    poet: "Rudyard Kipling",
    year: 1910,
    text: `If you can keep your head when all about you
Are losing theirs and blaming it on you;
If you can trust yourself when all men doubt you,
But make allowance for their doubting too:
If you can wait and not be tired by waiting,
Or being lied about, don't deal in lies,
Or being hated don't give way to hating,
And yet don't look too good, nor talk too wise;

If you can dream, and not make dreams your master;
If you can think, and not make thoughts your aim,
If you can meet with Triumph and Disaster
And treat those two impostors just the same:
If you can bear to hear the truth you've spoken
Twisted by knaves to make a trap for fools,
Or watch the things you gave your life to, broken,
And stoop and build 'em up with worn-out tools;

If you can make one heap of all your winnings
And risk it on one turn of pitch-and-toss,
And lose, and start again at your beginnings
And never breathe a word about your loss:
If you can force your heart and nerve and sinew
To serve your turn long after they are gone,
And so hold on when there is nothing in you
Except the Will which says to them: 'Hold on!'

If you can talk with crowds and keep your virtue,
Or walk with Kings, nor lose the common touch,
If neither foes nor loving friends can hurt you,
If all men count with you, but none too much:
If you can fill the unforgiving minute
With sixty seconds' worth of distance run,
Yours is the Earth and everything that's in it,
And, which is more, you'll be a Man, my son!`,
    note: "One sentence, thirty-two lines long, all \"if\" until the very end. The Triumph and Disaster lines hang over the players' entrance at Wimbledon.",
  },
  {
    id: "kilmer-trees",
    title: "Trees",
    poet: "Joyce Kilmer",
    year: 1913,
    text: `I think that I shall never see
A poem lovely as a tree.

A tree whose hungry mouth is prest
Against the earth's sweet flowing breast;

A tree that looks at God all day,
And lifts her leafy arms to pray;

A tree that may in Summer wear
A nest of robins in her hair;

Upon whose bosom snow has lain;
Who intimately lives with rain.

Poems are made by fools like me,
But only God can make a tree.`,
    note: "Simple couplets that became one of the most memorized poems in America. Kilmer was killed in France five years later.",
  },
  {
    id: "brooke-soldier",
    title: "The Soldier",
    poet: "Rupert Brooke",
    year: 1914,
    text: `If I should die, think only this of me:
That there's some corner of a foreign field
That is for ever England. There shall be
In that rich earth a richer dust concealed;
A dust whom England bore, shaped, made aware,
Gave once her flowers to love, her ways to roam;
A body of England's, breathing English air,
Washed by the rivers, blest by suns of home.
And think, this heart, all evil shed away,
A pulse in the eternal mind, no less
Gives somewhere back the thoughts by England given;
Her sights and sounds; dreams happy as her day;
And laughter, learnt of friends; and gentleness,
In hearts at peace, under an English heaven.`,
    note: "The idealism of 1914, before the trenches. Brooke died on the way to Gallipoli the next spring. Read it next to Owen.",
  },
  {
    id: "teasdale-soft-rains",
    title: "There Will Come Soft Rains",
    poet: "Sara Teasdale",
    year: 1918,
    text: `There will come soft rains and the smell of the ground,
And swallows circling with their shimmering sound;

And frogs in the pools singing at night,
And wild plum-trees in tremulous white;

Robins will wear their feathery fire
Whistling their whims on a low fence-wire;

And not one will know of the war, not one
Will care at last when it is done.

Not one would mind, neither bird nor tree
If mankind perished utterly;

And Spring herself, when she woke at dawn,
Would scarcely know that we were gone.`,
    note: "Written during the 1918 flu and the First World War. Ray Bradbury borrowed it for a famous story about a house that outlives its family.",
  },
  {
    id: "mckay-if-we-must-die",
    title: "If We Must Die",
    poet: "Claude McKay",
    year: 1919,
    text: `If we must die, let it not be like hogs
Hunted and penned in an inglorious spot,
While round us bark the mad and hungry dogs,
Making their mock at our accursèd lot.
If we must die, O let us nobly die,
So that our precious blood may not be shed
In vain; then even the monsters we defy
Shall be constrained to honor us though dead!
O kinsmen! we must meet the common foe!
Though far outnumbered let us show us brave,
And for their thousand blows deal one death-blow!
What though before us lies the open grave?
Like men we'll face the murderous, cowardly pack,
Pressed to the wall, dying, but fighting back!`,
    note: "Written in the Red Summer of 1919, when white mobs attacked Black neighborhoods across America. A fight song in sonnet form, from the Harlem Renaissance.",
  },
  {
    id: "owen-anthem",
    title: "Anthem for Doomed Youth",
    poet: "Wilfred Owen",
    year: 1920,
    text: `What passing-bells for these who die as cattle?
Only the monstrous anger of the guns.
Only the stuttering rifles' rapid rattle
Can patter out their hasty orisons.
No mockeries now for them; no prayers nor bells,
Nor any voice of mourning save the choirs,
The shrill, demented choirs of wailing shells;
And bugles calling for them from sad shires.

What candles may be held to speed them all?
Not in the hands of boys, but in their eyes
Shall shine the holy glimmers of goodbyes.
The pallor of girls' brows shall be their pall;
Their flowers the tenderness of patient minds,
And each slow dusk a drawing-down of blinds.`,
    note: "A funeral service made of guns: the bells, prayers and choirs are all weapons. Owen was killed a week before the armistice.",
  },
  {
    id: "yeats-second-coming",
    title: "The Second Coming",
    poet: "W. B. Yeats",
    year: 1920,
    text: `Turning and turning in the widening gyre
The falcon cannot hear the falconer;
Things fall apart; the centre cannot hold;
Mere anarchy is loosed upon the world,
The blood-dimmed tide is loosed, and everywhere
The ceremony of innocence is drowned;
The best lack all conviction, while the worst
Are full of passionate intensity.

Surely some revelation is at hand;
Surely the Second Coming is at hand.
The Second Coming! Hardly are those words out
When a vast image out of Spiritus Mundi
Troubles my sight: a waste of desert sand;
A shape with lion body and the head of a man,
A gaze blank and pitiless as the sun,
Is moving its slow thighs, while all about it
Wind shadows of the indignant desert birds.
The darkness drops again; but now I know
That twenty centuries of stony sleep
Were vexed to nightmare by a rocking cradle,
And what rough beast, its hour come round at last,
Slouches towards Bethlehem to be born?`,
    note: "Written just after the First World War and the Russian Revolution. Probably the most quoted poem of the last hundred years; Chinua Achebe took \"Things Fall Apart\" from it.",
  },
  {
    id: "frost-fire-and-ice",
    title: "Fire and Ice",
    poet: "Robert Frost",
    year: 1920,
    text: `Some say the world will end in fire,
Some say in ice.
From what I've tasted of desire
I hold with those who favor fire.
But if it had to perish twice,
I think I know enough of hate
To say that for destruction ice
Is also great
And would suffice.`,
    note: "Nine lines, mostly one-syllable words, about the end of the world. Desire is fire, hate is ice, and the shrug of \"would suffice\" is the chill.",
  },
  {
    id: "frost-stopping-by-woods",
    title: "Stopping by Woods on a Snowy Evening",
    poet: "Robert Frost",
    year: 1923,
    text: `Whose woods these are I think I know.
His house is in the village though;
He will not see me stopping here
To watch his woods fill up with snow.

My little horse must think it queer
To stop without a farmhouse near
Between the woods and frozen lake
The darkest evening of the year.

He gives his harness bells a shake
To ask if there is some mistake.
The only other sound's the sweep
Of easy wind and downy flake.

The woods are lovely, dark and deep,
But I have promises to keep,
And miles to go before I sleep,
And miles to go before I sleep.`,
    note: "Frost said he wrote it in one go at dawn after staying up all night on another poem. The repeated last line is where it stops being about a horse ride.",
  },
  {
    id: "millay-first-fig",
    title: "First Fig",
    poet: "Edna St. Vincent Millay",
    year: 1920,
    text: `My candle burns at both ends;
It will not last the night;
But ah, my foes, and oh, my friends,
It gives a lovely light!`,
    note: "Four lines that became the motto of the Jazz Age. Every line is a dare.",
  },
  {
    id: "hughes-rivers",
    title: "The Negro Speaks of Rivers",
    poet: "Langston Hughes",
    year: 1921,
    text: `I've known rivers:
I've known rivers ancient as the world and older than the flow of human blood in human veins.

My soul has grown deep like the rivers.

I bathed in the Euphrates when dawns were young.
I built my hut near the Congo and it lulled me to sleep.
I looked upon the Nile and raised the pyramids above it.
I heard the singing of the Mississippi when Abe Lincoln went down to New Orleans, and I've seen its muddy bosom turn all golden in the sunset.

I've known rivers:
Ancient, dusky rivers.

My soul has grown deep like the rivers.`,
    note: "Written at seventeen, on a train crossing the Mississippi. Four rivers, thousands of years of history, one voice.",
  },
  {
    id: "donne-death",
    title: "Death, Be Not Proud",
    poet: "John Donne",
    year: 1633,
    text: `Death, be not proud, though some have callèd thee
Mighty and dreadful, for thou art not so;
For those whom thou think'st thou dost overthrow
Die not, poor death, nor yet canst thou kill me.
From rest and sleep, which yet thy pictures be,
Much pleasure, then from thee much more, must low
And soonest our best men with thee do go,
Rest of their bones and soul's delivery.
Thou art slave to fate, chance, kings and desperate men
And dost with poison, war and sickness dwell,
And poppy or charms can make us sleep as well
And better than thy stroke; why swell'st thou then?
One short sleep past, we wake eternally,
And death shall be no more; death, thou shalt die.`,
    note: "Donne talks to Death like a bully who's all bluff. Printed two years after he died.",
  },
  {
    id: "keats-belle-dame",
    title: "La Belle Dame sans Merci",
    poet: "John Keats",
    year: 1819,
    text: `O what can ail thee, knight-at-arms,
Alone and palely loitering?
The sedge has wither'd from the lake,
And no birds sing.

O what can ail thee, knight-at-arms,
So haggard and so woe-begone?
The squirrel's granary is full,
And the harvest's done.

I see a lily on thy brow
With anguish moist and fever dew,
And on thy cheeks a fading rose
Fast withereth too.

I met a lady in the meads,
Full beautiful—a faery's child,
Her hair was long, her foot was light,
And her eyes were wild.

I made a garland for her head,
And bracelets too, and fragrant zone;
She look'd at me as she did love,
And made sweet moan.

I set her on my pacing steed,
And nothing else saw all day long,
For sidelong would she bend, and sing
A faery's song.

She found me roots of relish sweet,
And honey wild, and manna dew,
And sure in language strange she said—
"I love thee true."

She took me to her elfin grot,
And there she wept, and sigh'd full sore,
And there I shut her wild wild eyes
With kisses four.

And there she lulled me asleep,
And there I dream'd—Ah! woe betide!
The latest dream I ever dream'd
On the cold hill's side.

I saw pale kings and princes too,
Pale warriors, death-pale were they all;
They cried—"La Belle Dame sans Merci
Hath thee in thrall!"

I saw their starved lips in the gloam,
With horrid warning gaped wide,
And I awoke and found me here,
On the cold hill's side.

And this is why I sojourn here,
Alone and palely loitering,
Though the sedge is wither'd from the lake,
And no birds sing.`,
    note: "\"The beautiful lady without mercy.\" A knight loved something not quite human, and it has drained him.",
  },
  {
    id: "yeats-when-you-are-old",
    title: "When You Are Old",
    poet: "W. B. Yeats",
    year: 1892,
    text: `When you are old and grey and full of sleep,
And nodding by the fire, take down this book,
And slowly read, and dream of the soft look
Your eyes had once, and of their shadows deep;

How many loved your moments of glad grace,
And loved your beauty with love false or true,
But one man loved the pilgrim soul in you,
And loved the sorrows of your changing face;

And bending down beside the glowing bars,
Murmur, a little sadly, how Love fled
And paced upon the mountains overhead
And hid his face amid a crowd of stars.`,
    note: "For Maud Gonne, who turned down his proposals for years. Very loosely based on a French sonnet by Ronsard.",
  },
  {
    id: "yeats-innisfree",
    title: "The Lake Isle of Innisfree",
    poet: "W. B. Yeats",
    year: 1890,
    text: `I will arise and go now, and go to Innisfree,
And a small cabin build there, of clay and wattles made;
Nine bean rows will I have there, a hive for the honey bee,
And live alone in the bee-loud glade.

And I shall have some peace there, for peace comes dropping slow,
Dropping from the veils of the morning to where the cricket sings;
There midnight's all a glimmer, and noon a purple glow,
And evening full of the linnet's wings.

I will arise and go now, for always, night and day,
I hear lake-water lapping with low sounds by the shore;
While I stand on the roadway, or on the pavements grey,
I hear it in the deep heart's core.`,
    note: "Yeats was homesick in London when a little fountain in a shop window reminded him of lake water.",
  },
  {
    id: "mccrae-flanders-fields",
    title: "In Flanders Fields",
    poet: "John McCrae",
    year: 1915,
    text: `In Flanders fields the poppies blow
Between the crosses, row on row,
That mark our place; and in the sky
The larks still bravely singing fly,
Scarce heard amidst the guns below.

We are the dead. Short days ago
We lived, felt dawn, saw sunset glow,
Loved and were loved, and now we lie
In Flanders fields.

Take up our quarrel with the foe,
To you from failing hands we throw
The Torch—be yours to hold it high;
If ye break faith with us who die,
We shall not sleep, though poppies grow
In Flanders fields.`,
    note: "An army doctor wrote it at Ypres after burying a friend. It's why people wear poppies for Remembrance Day.",
  },
];
