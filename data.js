// Rose Manor: Death of the Gardener
// Complete English Edition · Faithful 4-Act Tabletop Rules & Rose_Manor_Creative Oil Paintings

window.ROSE_MANOR_DATA = {
  meta: {
    title: "Rose Manor: Death of the Gardener",
    subtitle: "Six guests wanted him dead. Six guests struck tonight. Only one succeeded.",
    authorCredit: "December 29, 2026 · Original Mystery Design @Lahn · English Illustrated Edition",
    players: "1–5 Detectives (Cooperative Deduction · Optional Host)",
    duration: "90–120 Minutes · 4 Acts",
    era: "Modern Gothic Estate (RFID Mask Sensors, CCTV & Biometrics)",
    heroImage: "assets/03_Scenes/S01_Rose_Manor.jpg"
  },

  difficulties: [
    {
      id: "standard",
      recommended: true,
      icon: "🕰️",
      title: "Standard Mode",
      slotsLabel: "Unlock 14 Evidence Slots",
      slots: 14,
      missCost: 1,
      allowHints: true
    },
    {
      id: "solo",
      icon: "🕵️",
      title: "Solo Mode",
      slotsLabel: "Unlock 15 Evidence Slots",
      slots: 15,
      missCost: 1,
      allowHints: true
    },
    {
      id: "easy",
      icon: "🕯️",
      title: "Forgiving Mode",
      slotsLabel: "Unlock 17 Evidence Slots",
      slots: 17,
      missCost: 0,
      allowHints: true
    },
    {
      id: "hard",
      icon: "🥀",
      title: "Hardboiled Mode",
      slotsLabel: "Unlock 12 Evidence Slots",
      slots: 12,
      missCost: 1,
      allowHints: false
    }
  ],

  acts: [
    {
      id: 1,
      code: "ACT I",
      name: "Entering the Manor",
      duration: "~15 Mins",
      summary: "Review the initial site inspection findings, tonight's schedule, masquerade rules, and the 12:30 AM opening statements."
    },
    {
      id: 2,
      code: "ACT II",
      name: "Investigation",
      duration: "12:30 AM → 7:30 AM",
      summary: "Use your evidence slots to search manor locations, pull digital archives, and organize your Deduction Notes."
    },
    {
      id: 3,
      code: "ACT III",
      name: "Final Verdict",
      duration: "~15 Mins",
      summary: "Answer all 4 indictment questions, stamp and submit your Final Verdict for 13-point scoring, and unravel The Full Story."
    }
  ],

  prologue: {
    gateScene: {
      src: "assets/03_Scenes/S02_Main_Gate.jpg",
      caption: "The wrought-iron gates of Rose Manor in the midnight mountain storm"
    },
    hallGuestsScene: {
      src: "assets/07_Story/Opening/N02_Six_Masks.jpg",
      caption: "12:30 AM · Six motionless figures beneath the Grand Hall chandelier in identical black cloaks and rose-crested porcelain masks"
    },
    hallScenes: [
      {
        id: "six_masks",
        label: "🎭 Six Masked Guests",
        src: "assets/07_Story/Opening/N02_Six_Masks.jpg",
        caption: "12:30 AM · Six motionless figures beneath the Grand Hall chandelier in identical black cloaks and rose-crested porcelain masks"
      },
      {
        id: "arrival_storm",
        label: "☔ Martha Hayes at the Doors",
        src: "assets/07_Story/Opening/N01_Arrival.jpg",
        caption: "12:30 AM · Housekeeper Martha Hayes beneath a black umbrella at the front doors, clutching the brass master key"
      },
      {
        id: "wide_hall",
        label: "🕯️ Grand Hall Chandelier View",
        src: "assets/03_Scenes/S17_Grand_Hall_Six_Guests.jpg",
        caption: "Wide view of the candlelit Grand Hall as the six masked guests await your arrival"
      }
    ],
    envelopeRelic: {
      src: "assets/02_Evidence/01_Intro_Invitation.jpg",
      caption: "Unsigned cream vellum invitation pressed with a single dried rose thorn"
    },
    toastRelic: {
      src: "assets/07_Story/Opening/N04_Midnight_Toast.jpg",
      caption: "9:10 PM: The Gardener raises his glass in his flowerless bronze mask to make the announcement of “The Midnight Return”"
    },
    keyRelic: {
      src: "assets/02_Evidence/62_Intro_Key.jpg",
      caption: "Housekeeper Martha Hayes's sole brass mechanical master key, used to lock the estate at 10:00 PM"
    },
    letter: [
      "One week ago, an unsigned letter arrived on heavy cream vellum. Pressed into the paper was a single dried rose thorn.",
      "“This Saturday marks the Twentieth Anniversary of the ‘Colorless’ Rose. At midnight, I shall prune one rose at Rose Manor. Please come as my witness. If I survive past midnight, you need only stay and enjoy the celebration. If I do not, please begin your work.\nThe Gardener”"
    ],
    midnightReturnTitle: "“The Midnight Return”",
    midnightReturn: [
      "Holding a dark secret over each of his six guests, the Gardener sent out invitations under the banner of the ‘Colorless’ Rose Twentieth Anniversary. Tucked inside every guest's envelope was one private line: “Tonight, I will return what belongs to you.”",
      "Only after the iron gates locked behind them did he announce the true rule of the evening. Six sealed envelopes rested on the table: at midnight, five would be returned to their owners, and the sixth would be cut open in front of everyone.",
      "Nobody knew whose secret would be exposed at midnight, so all six guests had a reason to strike before the clock struck twelve."
    ],
    arrival: [
      "The mountain storm broke without warning. You reached the wrought-iron manor gates at 12:30 AM, moments before a mudslide swallowed the mountain road behind you. County police radioed through the static: the earliest officers can clear the pass and climb the ridge is 7:30 AM.",
      "Housekeeper Martha Hayes stood beneath a black umbrella at the front doors, her face paler than the canopy.",
      "“The master is in the Glass Greenhouse,” she whispered. “The guests are all waiting in the Grand Hall. They... are still wearing their masks.”",
      "Six figures stood motionless beneath the chandelier in identical hooded black cloaks and ivory porcelain masks, told apart only by the single rose sculpted above each brow. One broad-shouldered figure beneath a Black rose seemed to be scanning every exit. Near the mirror stood a poised silhouette in Red, while a tall figure in White kept rubbing his gloved palms together. Beside a restless guest in Yellow stood a smaller figure in Pink clutching a bandaged hand against her cloak, and closest to the rain-streaked windows waited a quiet figure in Blue, completely still.",
      "You stepped forward: “Please take off your masks.”",
      "A long silence hung over the hall before the first gloved hand finally moved."
    ]
  },

  atlasMaps: [
    {
      id: "M01",
      code: "PLATE 01",
      title: "Estate Grounds",
      subtitle: "Exterior routes, CAM-04 & CAM-05 angles, Glass Greenhouse (#1) & Tool Shed (#8)",
      src: "assets/04_Maps/Public/M01_Estate_Grounds.jpg"
    },
    {
      id: "M02",
      code: "PLATE 02",
      title: "Main House · Ground Floor",
      subtitle: "Music Room (#2), Cloakroom (#3), Covered Terrace, Mask Gallery (#4) & The Study (#5)",
      src: "assets/04_Maps/Public/M02_Ground_Floor.jpg"
    },
    {
      id: "M03",
      code: "PLATE 03",
      title: "Upper Floor & Roof",
      subtitle: "Primary Bedroom (#6), CAM-03 East Hall, Service Stairs, Rooftop (#7A) & North Balcony (#7B)",
      src: "assets/04_Maps/Public/M03_Upper_Floor_and_Roof.jpg"
    }
  ],

  manorDirectory: [
    { name: "Grand Hall", pos: "Main House 1F Center", exits: "Main Entrance, East & West Corridors, Grand Staircase" },
    { name: "Mask Gallery (#4)", pos: "East of Grand Hall (1F)", exits: "Open archway directly into Grand Hall (No RFID)" },
    { name: "The Study (#5)", pos: "Main House 1F East Wing", exits: "Interior corridor door (RFID sensor)" },
    { name: "Cloakroom (#3)", pos: "Main House 1F West Wing", exits: "Interior corridor door (RFID sensor), Exterior garden side door (No RFID / No CCTV)" },
    { name: "Music Room (#2)", pos: "Main House 1F West Wing End", exits: "Corridor glass doors (RFID + CAM-02), Unlocked French doors to West Terrace" },
    { name: "West Covered Terrace", pos: "West flank of Main House (Roofed)", exits: "Directly links Music Room French doors ↔ Cloakroom exterior side door (No RFID / No CCTV)" },
    { name: "Primary Bedroom (#6)", pos: "Main House 2F East Corridor", exits: "Grand Staircase, Service Stairs (CAM-03 in 2F East Corridor; No RFID)" },
    { name: "2F North Balcony (#7B)", pos: "Main House 2F North, directly over Garden Path", exits: "2F Corridor (No RFID; CAM-04 films path below)" },
    { name: "Rooftop Platform (#7A)", pos: "Flat roof directly above Music Room", exits: "Exterior maintenance ladder (No RFID / No CCTV)" },
    { name: "Tool Shed (#8)", pos: "Rear grounds (~5-min walk from Greenhouse)", exits: "Single door (RFID authorization required)" },
    { name: "Glass Greenhouse (#1)", pos: "Deep eastern garden (~3-min walk from Main House)", exits: "Single door (RFID authorization + CAM-05), no other exit" }
  ],

  manorScenes: [
    {
      id: "scene_manor",
      title: "Rose Manor Estate",
      tag: "ESTATE OVERVIEW",
      src: "assets/03_Scenes/S01_Rose_Manor.jpg",
      note: "Main château on the left, West Covered Terrace along the flank, and the isolated Glass Greenhouse deep in the eastern gardens."
    },
    {
      id: "scene_hall",
      title: "Grand Hall (1F Center)",
      tag: "CENTRAL HUB",
      src: "assets/03_Scenes/S03_Grand_Hall.jpg",
      note: "Connects the main entrance, grand staircase, East Wing, and West Wing."
    },
    {
      id: "scene_terrace",
      title: "West Covered Terrace",
      tag: "NO RFID / NO CCTV",
      src: "assets/03_Scenes/S13_West_Terrace.jpg",
      note: "Links the Music Room's unlocked French doors directly to the Cloakroom's exterior side door without passing a single sensor."
    },
    {
      id: "scene_stairs",
      title: "Service Stairs",
      tag: "NO RFID",
      src: "assets/03_Scenes/S15_Service_Stairs.jpg",
      note: "Back staircase ascending from the 1F West Wing toward the 2F East Corridor with no RFID door reader."
    },
    {
      id: "scene_corridor",
      title: "2F East Corridor",
      tag: "CCTV CAM-03",
      src: "assets/03_Scenes/S16_East_Corridor.jpg",
      note: "Upper hallway outside the Primary Bedroom monitored by CAM-03."
    },
    {
      id: "scene_path",
      title: "Garden Path",
      tag: "CCTV CAM-04",
      src: "assets/03_Scenes/S14_Garden_Path.jpg",
      note: "Stone lantern walkway running directly beneath the 2F North Balcony toward the Glass Greenhouse."
    }
  ],

  characters: [
    {
      id: "gardener",
      isVictim: true,
      unmaskOrder: 8,
      codename: "The Gardener (Deceased)",
      name: "Arthur Ashford",
      meta: "61 yrs · Male · 175 cm (5'9\") · Master of Rose Manor & Rose Breeder",
      color: "#c88a4b",
      maskedPortrait: "assets/01_Characters/08_Gardener_Masked.jpg",
      portrait: "assets/01_Characters/08_Gardener.jpg",
      maskIcon: "assets/05_Masks/Public/M07_Gardener_Bronze.png",
      maskLabel: "Flowerless Hammered Bronze Mask",
      bio: "Founder of the Ashford Foundation and master of Rose Manor. Rose to international acclaim twenty years ago with a near-transparent white cultivar named ‘Colorless’. Often told his guests: “You are the flowers; I am merely in charge of pruning.”",
      victimRelation: "The victim himself. Hosted tonight's Twentieth Anniversary banquet and announced ‘The Midnight Return’ with six sealed envelopes on the table.",
      otherRelations: "Discovered face-down on the wet gravel of the locked Glass Greenhouse at 11:40 PM with his bronze mask strapped on, his cream silk scarf neatly knotted, and long garden shears plunged into his back.",
      detectiveNote: "Preliminary window of death: 10:30 PM to 11:10 PM. Wore an unadorned bronze mask with no flower.",
      testimony: null
    },
    {
      id: "housekeeper",
      isStaff: true,
      unmaskOrder: 7,
      codename: "The Housekeeper",
      name: "Martha Hayes",
      meta: "58 yrs · Female · 158 cm (5'2\") · Head Housekeeper (22 Years)",
      color: "#cfa156",
      maskedPortrait: null,
      portrait: "assets/01_Characters/07_Housekeeper.jpg",
      maskIcon: null,
      maskLabel: "No Mask Worn (Manor Staff · Holds Sole Brass Master Key)",
      bio: "Has served at Rose Manor for twenty-two years. Does not wear a mask, is not one of the Six Roses, and carries the estate's only mechanical master key.",
      victimRelation: "Long-serving head housekeeper to Arthur Ashford. Cleared and locked both the Glass Greenhouse and Tool Shed at 10:00 PM.",
      otherRelations: "Unlocked the Glass Greenhouse alongside Julian Ashford at 11:40 PM when the Gardener failed to return.",
      detectiveNote: "Pale, composed, and watchful. Observes every guest in the Grand Hall in silence while clutching the brass master key.",
      testimony:
        "“At 10:45 PM, I brought hot tea to the Music Room. Through the corridor glass doors, I saw Miss Blue Rose seated at the grand piano. Her back was turned to me, and the glossy black piano lid reflected her Blue Rose mask. The piano music played right up until nearly 11:00 PM. I knocked, she didn't answer, so I set the tray outside the threshold. Around 10:48 PM, there was a loud ‘BANG’ outside. I assumed it was a leftover firework.”"
    },
    {
      id: "red",
      unmaskOrder: 2,
      codename: "Red Rose",
      name: "Celeste Vance",
      meta: "41 yrs · Female · 168 cm (5'6\") · Film Actress",
      color: "#d93848",
      maskedPortrait: "assets/01_Characters/01_Red_Rose_Masked.jpg",
      portrait: "assets/01_Characters/01_Red_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M01_Red_Rose.png",
      maskLabel: "Crimson Rose Porcelain Mask",
      bio: "Shot to stardom overnight in her twenties, though leading film roles have grown scarce in recent years.",
      victimRelation: "Arthur Ashford financed her debut motion picture twenty years ago.",
      otherRelations: "Ex-wife of Black Rose (Marcus Cole, divorced six years ago); once co-starred in a stage play alongside Blue Rose (Elena Ward).",
      detectiveNote: "When untying her mask, she checked her reflection in the mirror first, and only afterward glanced toward the greenhouse.",
      testimony:
        "“Earlier around 10:15 PM, I poured Arthur a glass of vintage red wine here in the Grand Hall before he carried it into his Study. From 10:30 PM to 11:00 PM? I stayed right here by the Grand Hall fireplace drinking alone, and never once stepped down the East Hall. Oh, just past 10:30 PM, I did see White Rose hurry into the Cloakroom. Anyone who acts for a living can tell: those were the footsteps of a man with something heavy on his mind.”"
    },
    {
      id: "white",
      unmaskOrder: 4,
      codename: "White Rose",
      name: "Dr. Simon Hale",
      meta: "48 yrs · Male · 186 cm (6'1\") · Cardiologist",
      color: "#e6e1d6",
      maskedPortrait: "assets/01_Characters/02_White_Rose_Masked.jpg",
      portrait: "assets/01_Characters/02_White_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M02_White_Rose.png",
      maskLabel: "White Rose Porcelain Mask",
      bio: "Arthur Ashford's private cardiologist and personal physician for more than twenty years.",
      victimRelation: "Manages Arthur's daily prescriptions and cervical-spine physical therapy; one of the very few people allowed directly behind his back.",
      otherRelations: "Treated Blue Rose (Elena Ward) for wrist strain; noticeably avoids making eye contact with Pink Rose (Sophie Fletcher).",
      detectiveNote: "Keeps wiping his palms with a handkerchief over and over, even though nothing is on his hands.",
      testimony:
        "“I felt unwell, so at 10:33 PM I went into the inner lounge of the Cloakroom to rest and didn't come out until 11:05 PM. I never went near the Greenhouse. That note wasn't written by me. The security camera? That... I cannot explain.”"
    },
    {
      id: "black",
      unmaskOrder: 1,
      codename: "Black Rose",
      name: "Marcus Cole",
      meta: "52 yrs · Male · 181 cm (5'11\") · Security Firm CEO",
      color: "#8c96a6",
      maskedPortrait: "assets/01_Characters/03_Black_Rose_Masked.jpg",
      portrait: "assets/01_Characters/03_Black_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M03_Black_Rose.png",
      maskLabel: "Black Rose Porcelain Mask",
      bio: "Former police officer who resigned from the force nineteen years ago to found his own private security firm.",
      victimRelation: "His company installed every CCTV camera and RFID access lock across Rose Manor.",
      otherRelations: "Ex-husband of Red Rose (Celeste Vance), though he still steps in to drink toasts on her behalf at banquets.",
      detectiveNote: "Counts every exit the moment he walks into a room; speaks in clipped half-sentences.",
      testimony:
        "“Occupational habit: patrolling the Grand Hall and checking the front entrance doors between 10:30 PM and 11:00 PM. Funny thing, though: I didn't run into a single soul out there. A gunshot? I never said it was a gunshot. You did.”"
    },
    {
      id: "yellow",
      unmaskOrder: 3,
      codename: "Yellow Rose",
      name: "Julian Ashford",
      meta: "33 yrs · Male · 178 cm (5'10\") · Foundation Vice Chair",
      color: "#e0a938",
      maskedPortrait: "assets/01_Characters/04_Yellow_Rose_Masked.jpg",
      portrait: "assets/01_Characters/04_Yellow_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M04_Yellow_Rose.png",
      maskLabel: "Yellow Rose Porcelain Mask",
      bio: "The victim's nephew and legal heir, raised at Rose Manor by his uncle since childhood.",
      victimRelation: "Quarrelled bitterly with his uncle in recent months over heavy investment losses.",
      otherRelations: "Recommended Blue Rose (Elena Ward) to the manor three months ago; actively courting Pink Rose (Sophie Fletcher).",
      detectiveNote: "Smiles far too much for a murder scene; a smudge of greyish-white stone powder clings to his tuxedo cuff.",
      testimony:
        "“Around 10:30 PM I stepped just outside the Grand Hall's front entrance doors to smoke a cigarette and make business calls. Call logs? Reception in these mountains is hopeless; not a single call connected. My uncle raised me like a son. Why on earth would I harm him?”"
    },
    {
      id: "blue",
      unmaskOrder: 6,
      codename: "Blue Rose",
      name: "Elena Ward",
      meta: "34 yrs · Female · 166 cm (5'5\") · Concert Pianist",
      color: "#4a80d4",
      maskedPortrait: "assets/01_Characters/05_Blue_Rose_Masked.jpg",
      portrait: "assets/01_Characters/05_Blue_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M05_Blue_Rose.png",
      maskLabel: "Blue Rose Porcelain Mask",
      bio: "Artist-in-residence at Rose Manor for the past three months, commissioned to compose a suite for the twentieth anniversary of the ‘Colorless’ rose.",
      victimRelation: "Retained in residence by Arthur Ashford, who deeply admired her piano suite ‘The Winter Rose’.",
      otherRelations: "Patient of White Rose (Dr. Simon Hale) for wrist strain; former stage collaborator of Red Rose (Celeste Vance).",
      detectiveNote: "The calmest of the six. Looking toward the tall arched windows, she asks quietly: “Is it still raining outside?”",
      testimony:
        "“I was in the Music Room, playing from 10:30 PM until nearly 11:00 PM: ‘The Winter Rose’, one complete performance through. Mrs. Hayes saw me. In between? Never paused once, and I didn't hear any unusual sound either.”"
    },
    {
      id: "pink",
      unmaskOrder: 5,
      codename: "Pink Rose",
      name: "Sophie Fletcher",
      meta: "28 yrs · Female · 163 cm (5'4\") · Personal Assistant",
      color: "#e07a9a",
      maskedPortrait: "assets/01_Characters/06_Pink_Rose_Masked.jpg",
      portrait: "assets/01_Characters/06_Pink_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M06_Pink_Rose.png",
      maskLabel: "Pink Rose Porcelain Mask",
      bio: "Joined Rose Manor one year ago to manage guest rosters, correspondence, and the Gardener's daily schedule.",
      victimRelation: "Personal assistant to Arthur Ashford; knows his nightly itinerary better than anyone alive.",
      otherRelations: "Lukewarm toward Yellow Rose's (Julian Ashford's) courtship; has repeatedly asked White Rose (Dr. Hale) about events from years ago.",
      detectiveNote: "Her left palm is wrapped in a white linen handkerchief; claims she pricked her hand on a rose thorn.",
      testimony:
        "“After 10:30 PM I was in the office double-checking the guest roster for the midnight ceremony. Past 11:00 PM, I went out to the Greenhouse to remind Mr. Ashford. The door unlocked, and he was already lying there. I panicked and ran out. I... should have told everyone immediately. I'm sorry.”"
    }
  ],

  publicCards: [
    {
      id: "P1",
      type: "public",
      title: "Crime Scene Examination",
      tags: ["#Greenhouse", "#WhiteMask"],
      summary: "Body position, wet gravel & coat back, scant blood, block-letter therapy card",
      images: [
        {
          src: "assets/07_Story/Opening/N07_Discovery.jpg",
          caption: "11:40 PM Discovery: In the center of the Glass Greenhouse, Arthur Ashford lies face-down on the gravel floor. Both the gravel around him and the back of his coat are soaking wet, and there are no signs of a struggle."
        },
        {
          src: "assets/02_Evidence/02_P1_Bronze_Mask.jpg",
          caption: "His flowerless bronze mask remains strapped to his face, and his cream silk scarf is tied neatly around his neck."
        },
        {
          src: "assets/02_Evidence/03_P1_Shears.jpg",
          caption: "A pair of long-handled garden shears is plunged into his back. Only a small stain of blood surrounds the wound."
        },
        {
          src: "assets/02_Evidence/04_P1_Card.jpg",
          caption: "",
          inlineQuote: "Cardstock note: “10:40 PM, GREENHOUSE. LET'S DO PHYSICAL THERAPY EARLY TONIGHT. Signed, WHITE”"
        }
      ],
      content: [],
      timelineEvents: []
    },
    {
      id: "P2",
      type: "public",
      title: "Preliminary Forensics",
      tags: ["#Forensics", "#Greenhouse"],
      summary: "Estimated time of death 10:30 PM to 11:10 PM; unusually minimal bleeding from dorsal shear wound",
      images: [
        {
          src: "assets/03_Scenes/S05_Glass_Greenhouse.jpg",
          caption: "The sealed Glass Greenhouse illuminated by storm light and brass misting pipes."
        },
        {
          src: "assets/08_English_Props/01_Public/P2_Examination.jpg",
          fit: "contain",
          fillBox: true,
          cropPos: "center 30%",
          caption: ""
        }
      ],
      content: [],
      timelineEvents: []
    },
    {
      id: "P3",
      type: "public",
      title: "Greenhouse Entrance Security Footage",
      tags: ["#CCTV", "#Greenhouse", "#WhiteMask", "#PinkMask"],
      summary: "Continuous doorway footage from 10:00 PM lockup through 11:40 PM discovery",
      images: [
        {
          src: "assets/03_Scenes/S05_Glass_Greenhouse.jpg",
          caption: "Security camera CAM-05 monitors the single entrance into the Glass Greenhouse."
        },
        {
          src: "assets/06_CCTV/Public/P3_Greenhouse.jpg",
          tallStrip: true,
          caption: "",
          inlineTable: {
            headers: ["Time", "What the Footage Captures"],
            rows: [
              { time: "10:00 PM", text: "Housekeeper Martha Hayes clears the Greenhouse, confirms nobody is inside, and locks the door" },
              { time: "10:36 PM", text: "Bronze Mask (Arthur Ashford) enters alone" },
              { time: "10:41 PM", text: "White Rose Mask enters" },
              { time: "10:53 PM", text: "White Rose Mask leaves" },
              { time: "11:14 PM", text: "Pink Rose Mask enters, cradling something against her chest" },
              { time: "11:17 PM", text: "Pink Rose Mask leaves empty-handed" },
              { time: "11:40 PM", text: "Yellow Rose & Housekeeper unlock the door and discover the body" }
            ]
          },
          inlineNote: "Footage is complete and unedited. Nobody else entered or exited at any other time."
        }
      ],
      content: [],
      timelineEvents: [
        { time: "10:00 PM", actor: "housekeeper", text: "Martha Hayes clears & locks both the Glass Greenhouse and Tool Shed", source: "P3" },
        { time: "10:36 PM", actor: "gardener", text: "Bronze Mask (Arthur Ashford) enters Glass Greenhouse alone", source: "P3" },
        { time: "10:41 PM", actor: "white", conflict: true, text: "CAM-05: White Rose Mask enters Glass Greenhouse", source: "P3" },
        { time: "10:53 PM", actor: "white", conflict: true, text: "CAM-05: White Rose Mask leaves Glass Greenhouse", source: "P3" },
        { time: "11:14 PM", actor: "pink", text: "CAM-05: Pink Rose Mask enters Glass Greenhouse holding an object (leaves empty-handed at 11:17 PM)", source: "P3" },
        { time: "11:40 PM", actor: "yellow", text: "Julian Ashford & Martha Hayes unlock Glass Greenhouse and discover corpse", source: "P3" }
      ]
    },
    {
      id: "P4",
      type: "public",
      title: "Tonight's Manor Schedule",
      tags: ["#Timeline", "#Concert"],
      summary: "Evening events from 7:00 PM arrival & “The Midnight Return” announcement to the 12:05 AM rainstorm",
      images: [
        {
          src: "assets/03_Scenes/S01_Rose_Manor.jpg",
          caption: "Rose Manor illuminated for the twentieth-anniversary masquerade banquet."
        },
        {
          src: "assets/07_Story/Opening/N05_Winter_Rose.jpg",
          caption: "8:40 PM to 9:06 PM: Blue Rose performs ‘The Winter Rose’ in the Music Room before all guests."
        },
        {
          src: "assets/07_Story/Opening/N04_Midnight_Toast.jpg",
          caption: "9:10 PM: The Gardener raises his glass for the announcement of “The Midnight Return”."
        }
      ],
      announcementBox: {
        title: "The Announcement of “The Midnight Return”",
        paragraphs: [
          "Holding a dark secret over each of his six guests, the Gardener sent out invitations under the banner of the ‘Colorless’ Rose Twentieth Anniversary. Tucked inside every guest's envelope was one private line: “Tonight, I will return what belongs to you.”",
          "At 9:10 PM, he unveiled the true stakes of the evening. Six sealed envelopes rested on the table: at midnight, five would be returned to their owners, and the sixth would be cut open in front of everyone.",
          "Nobody knew whose secret would be exposed at midnight, so all six guests had a reason to strike before the clock struck twelve."
        ]
      },
      table: {
        headers: ["Time", "Scheduled Event"],
        rows: [
          { time: "7:00 PM", text: "Guests arrive for the 20th Anniversary of ‘Colorless’ (each privately promised: “Tonight, I will return what belongs to you”); collect masks & cloaks in the Mask Gallery" },
          { time: "8:00 PM", text: "Anniversary banquet dinner" },
          { time: "8:40 PM–9:06 PM", text: "Blue Rose performs ‘The Winter Rose’ suite in the Music Room (all present, 26 mins)" },
          { time: "9:10 PM", text: "The Announcement of “The Midnight Return”: The Gardener places 6 sealed envelopes on the table (5 returned at midnight, 1 cut open before all)" },
          { time: "10:00 PM", text: "Chef departs manor, main iron gates locked; Housekeeper inspects Greenhouse & Tool Shed (all intact)" },
          { time: "After 10:00 PM", text: "Free time around the manor" },
          { time: "11:40 PM", text: "Gardener fails to return; Yellow Rose asks Housekeeper to open Greenhouse: body discovered" },
          { time: "12:05 AM", text: "Mountain rainstorm begins (12:30 AM Detectives arrive just before landslide)" }
        ]
      },
      content: [],
      timelineEvents: [
        { time: "8:40 PM", actor: "blue", text: "Elena Ward performs ‘The Winter Rose’ live before all guests (26 mins, ends 9:06 PM)", source: "P4" },
        { time: "9:10 PM", actor: "gardener", text: "Arthur makes the announcement of ‘The Midnight Return’ with 6 sealed envelopes: 5 returned at midnight, 1 cut open publicly", source: "P4" },
        { time: "12:05 AM", actor: "housekeeper", text: "Mountain rainstorm begins (25 minutes AFTER the 11:40 PM discovery)", source: "P4" }
      ]
    },
    {
      id: "P5",
      type: "public",
      title: "Rules of the Night of Roses",
      tags: ["#Masks"],
      summary: "Codenames only, porcelain mask color = identity, identical cloaks & gloves, nobody leaves before midnight",
      images: [
        {
          src: "assets/02_Evidence/61_P5_Costume.jpg",
          caption: "Every guest wears an identical hooded black cloak, black gloves, and porcelain rose mask — only the rose color identifies them."
        },
        {
          src: "assets/08_English_Props/01_Public/P5_House_Rules.jpg",
          fit: "contain",
          fillCrop: true,
          cropPos: "center 34%",
          enlargeIcon: true,
          caption: "Official house rules for the Night of Roses — click the enlarge icon to view the full banner."
        }
      ],
      content: [],
      timelineEvents: []
    }
  ],

  locations: [
    {
      id: "loc1",
      num: 1,
      name: "Glass Greenhouse",
      zone: "Deep Eastern Garden (3-min walk from house · Single RFID Door, No Other Exit)",
      sceneImage: "assets/03_Scenes/S05_Glass_Greenhouse.jpg",
      mapPos: { x: 745, y: 405, w: 195, h: 125 },
      rfid: true,
      cctv: "CAM-05",
      cards: {
        A: {
          id: "1A",
          shortLabel: "Around the Body",
          title: "Glass Greenhouse: Around the Body",
          tags: ["#Greenhouse", "#Timeline", "#PinkMask"],
          images: [
            {
              src: "assets/02_Evidence/05_1A_Misters.jpg",
              caption: "Brass overhead misting nozzles: timer ran once from 11:00 PM to 11:05 PM"
            },
            {
              src: "assets/02_Evidence/06_1A_Gravel.jpg",
              caption: "Bone-dry gravel silhouette preserved directly beneath the victim's torso"
            },
            {
              src: "assets/02_Evidence/07_1A_Shoeprints.jpg",
              caption: "Small-sized shoeprints crossing the wet gravel to the body and turning back"
            }
          ],
          content: [],
          timelineEvents: [
            {
              time: "11:00 PM",
              actor: "gardener",
              highlight: true,
              text: "Greenhouse overhead misters spray (11:00 PM–11:05 PM): gravel BENEATH corpse stayed dry (he collapsed before 11:00 PM!)",
              source: "1A"
            }
          ]
        },
        B: {
          id: "1B",
          shortLabel: "Beneath the Scarf",
          title: "Glass Greenhouse: Beneath the Scarf",
          tags: ["#Greenhouse", "#Forensics", "#20YearsAgo"],
          images: [
            {
              src: "assets/02_Evidence/10_1B_Trace.jpg",
              caption: "Deep crossed ligature furrow beneath the silk scarf showing clear signs of strangulation and faint spiral ridges"
            },
            {
              src: "assets/02_Evidence/09_1B_Collar.jpg",
              caption: "Top two dress-shirt buttons undone beneath the neatly retied silk scarf"
            },
            {
              src: "assets/02_Evidence/08_1B_Tag.jpg",
              caption: "Scorched metal botanical tag stamped 'L-06' clenched inside his right fist"
            }
          ],
          content: [],
          timelineEvents: []
        }
      }
    },
    {
      id: "loc2",
      num: 2,
      name: "Music Room",
      zone: "1F West Wing End (RFID Corridor Glass Door · Unlocked Terrace French Doors)",
      sceneImage: "assets/03_Scenes/S06_Music_Room.jpg",
      mapPos: { x: 55, y: 245, w: 165, h: 120 },
      rfid: true,
      cctv: "CAM-02",
      cards: {
        A: {
          id: "2A",
          shortLabel: "Open View",
          title: "Music Room: Open View",
          tags: ["#MusicRoom", "#BlueMask", "#BlindSpot"],
          images: [
            {
              src: "assets/02_Evidence/11_2A_Tea.jpg",
              caption: "Porcelain teacup outside the corridor glass doors: stone cold, untouched"
            },
            {
              src: "assets/02_Evidence/12_2A_Terrace.jpg",
              caption: "Unlocked French doors opening directly onto the West Covered Terrace"
            },
            {
              src: "assets/02_Evidence/13_2A_Tracks.jpg",
              caption: "Two parallel wheel tracks pressed into the terrace moss, scuffed over by footsteps"
            },
            {
              src: "assets/02_Evidence/14_2A_Program.jpg",
              caption: "Heavy cream cardstock recital program with its final page sliced cleanly away"
            }
          ],
          content: [],
          timelineEvents: []
        },
        B: {
          id: "2B",
          shortLabel: "Inside the Grand Piano",
          title: "Music Room: Inside the Grand Piano",
          tags: ["#MusicRoom", "#BlueMask", "#Timeline"],
          images: [
            {
              src: "assets/02_Evidence/17_2B_Player_Piano.jpg",
              caption: "Concert grand piano fitted with a motorized solenoid player-piano system"
            },
            {
              src: "assets/02_Evidence/18_2B_Recorder.jpg",
              caption: "Auto-player system memory: recorded 8:40 PM–9:06 PM, replayed 10:32 PM–10:58 PM"
            },
            {
              src: "assets/02_Evidence/16_2A_Bass_String.jpg",
              caption: "Copper-wound bass string hanging loose and slack after being put back"
            }
          ],
          table: {
            headers: ["Time", "Auto-Player System Log"],
            rows: [
              { time: "8:40 PM–9:06 PM", text: "RECORDING: Duration 26 minutes" },
              { time: "10:32 PM–10:58 PM", text: "PLAYBACK: Replaying previous recording" }
            ]
          },
          content: [],
          timelineEvents: [
            {
              time: "10:32 PM",
              actor: "blue",
              conflict: true,
              text: "Grand Piano Auto-Player initiates PLAYBACK of the 8:40 PM recording (runs unattended until 10:58 PM)",
              source: "2B"
            }
          ]
        }
      }
    },
    {
      id: "loc3",
      num: 3,
      name: "Cloakroom",
      zone: "1F West Wing (Interior RFID Door · Unmonitored Exterior Garden Side Door)",
      sceneImage: "assets/03_Scenes/S07_Cloakroom.jpg",
      mapPos: { x: 235, y: 245, w: 145, h: 120 },
      rfid: true,
      cctv: null,
      cards: {
        A: {
          id: "3A",
          shortLabel: "White Rose Mask",
          title: "Cloakroom: White Rose Mask",
          tags: ["#WhiteMask", "#BlindSpot"],
          images: [
            {
              src: "assets/02_Evidence/19_3A_White_Mask.jpg",
              caption: "Dr. Simon Hale's White Rose porcelain mask resting in the Cloakroom"
            },
            {
              src: "assets/02_Evidence/20_3A_Buckle.jpg",
              caption: "Leather strap buckled tightly at the 2nd hole; heavy habitual wear is at the 5th hole"
            },
            {
              src: "assets/02_Evidence/21_3A_Bench.jpg",
              caption: "Velvet lounge bench inside the inner room: completely smooth and undisturbed"
            },
            {
              src: "assets/02_Evidence/22_3A_Side_Door.jpg",
              caption: "Exterior side door to the garden & terrace left slightly ajar (No RFID / No CCTV)"
            }
          ],
          content: [],
          timelineEvents: []
        },
        B: {
          id: "3B",
          shortLabel: "Cloak Pocket",
          title: "Cloakroom: Cloak Pocket",
          tags: ["#WhiteMask", "#MusicRoom"],
          images: [
            {
              src: "assets/02_Evidence/23_3B_Pocket.jpg",
              caption: "Trimmed cream cardstock note tucked inside Dr. Hale's black cloak pocket"
            },
            {
              src: "assets/02_Evidence/24_3B_Reverse.jpg",
              caption: "Uneven cut edge showing printed letters 'TH...' from a musical title on the reverse"
            },
            {
              src: "assets/08_English_Props/02_Search/3B_Front.jpg",
              fit: "contain",
              caption: "Close-up of the block-letter warning slip tucked inside White Rose's cloak pocket"
            }
          ],
          content: [
            "Tucked inside White Rose's cloak pocket is a slip of heavy cream cardstock written in boxy block capitals:",
            "“EVERY MASK HAS A CHIP INSIDE: WHEREVER YOU WALK LEAVES A LOG. IF YOU WANT TO GO UPSTAIRS QUIETLY, LEAVE YOUR MASK IN THE CLOAKROOM. NOBODY IS ON THE SECOND FLOOR FROM 10:40 PM TO 11:00 PM.”",
            "Unsigned. Its cut edge is uneven; printed on the reverse edge is a sliced fragment (‘TH...’) of a musical piece title."
          ],
          timelineEvents: []
        }
      }
    },
    {
      id: "loc4",
      num: 4,
      name: "Mask Gallery",
      zone: "1F East of Grand Hall (Open Archway into Grand Hall)",
      sceneImage: "assets/03_Scenes/S04_Mask_Gallery.jpg",
      mapPos: { x: 535, y: 245, w: 135, h: 120 },
      rfid: false,
      cctv: null,
      cards: {
        A: {
          id: "4A",
          shortLabel: "Display Pedestals",
          title: "Mask Gallery: Display Pedestals",
          tags: ["#Masks", "#BlueMask"],
          images: [
            {
              src: "assets/02_Evidence/25_4A_Display.jpg",
              caption: "Seven wheeled wooden mannequin stands line the gallery: spare Stand #8 is missing"
            },
            {
              src: "assets/02_Evidence/26_4A_Chip.jpg",
              caption: "Diagram showing the RFID transponder chip embedded inside each porcelain mask"
            },
            {
              src: "assets/02_Evidence/27_4A_Register.jpg",
              caption: "Security manual sign-out register borrowed by Black, Pink, and Blue Roses"
            },
            {
              src: "assets/08_English_Props/02_Search/4A_Register.jpg",
              fit: "contain",
              caption: "Mask Gallery lending register close-up: Black Rose, Pink Rose, and Blue Rose"
            }
          ],
          content: [],
          timelineEvents: []
        },
        B: {
          id: "4B",
          shortLabel: "Missing Stand #8",
          title: "Mask Gallery: Missing Stand #8",
          tags: ["#Masks", "#BlueMask", "#MusicRoom"],
          images: [
            {
              src: "assets/02_Evidence/28_4B_Chest.jpg",
              caption: "Large outdoor cedar storage chest out on the West Covered Terrace"
            },
            {
              src: "assets/02_Evidence/29_4B_Stand.jpg",
              caption: "Wheeled Mannequin Stand #8 draped in a spare cloak with arms posed forward"
            },
            {
              src: "assets/02_Evidence/30_4B_Glaze.jpg",
              caption: "Smudge of blue porcelain glaze powder rubbed across the wooden brow"
            }
          ],
          content: [
            "Following the parallel wheel tracks onto the West Covered Terrace, you open a large outdoor storage chest and discover missing Mannequin Stand #8.",
            "It is still draped in a spare black cloak, its articulated wooden arms posed extending forward as though resting over a keyboard.",
            "Across its blank faceplate is a smudge of blue porcelain glaze powder: at the exact height of the rose sculpted on a mask's forehead."
          ],
          timelineEvents: []
        }
      }
    },
    {
      id: "loc5",
      num: 5,
      name: "The Study",
      zone: "1F East Wing (Interior RFID Door)",
      sceneImage: "assets/03_Scenes/S08_Study.jpg",
      mapPos: { x: 685, y: 245, w: 145, h: 120 },
      rfid: true,
      cctv: null,
      cards: {
        A: {
          id: "5A",
          shortLabel: "Planter & Pruning Journal",
          title: "The Study: Planter & Pruning Journal",
          tags: ["#RedMask", "#BlueMask", "#BlackMask"],
          images: [
            {
              src: "assets/02_Evidence/31_5A_Planter.jpg",
              caption: "Half-withered windowsill rose whose damp soil reeks of poured-out red wine"
            },
            {
              src: "assets/02_Evidence/32_5A_Glass.jpg",
              caption: "Empty crystal wine goblet bearing a crimson lipstick mark along the rim"
            },
            {
              src: "assets/02_Evidence/33_5A_Journal.jpg",
              caption: "Arthur Ashford's leather-bound ‘Pruning Journal’ open on his study desk"
            },
            {
              src: "assets/02_Evidence/63_5A_Knife.jpg",
              caption: "Confiscated dagger removed earlier from inside the Music Room piano bench"
            },
            {
              src: "assets/08_English_Props/02_Search/5A_Journal.jpg",
              fit: "contain",
              caption: "Handwritten page from the Gardener's Pruning Journal"
            }
          ],
          content: [],
          timelineEvents: []
        },
        B: {
          id: "5B",
          shortLabel: "Voice-Activated Recorder",
          title: "The Study: Voice-Activated Recorder",
          tags: ["#RedMask", "#10:48 PM_Shot", "#Timeline"],
          images: [
            {
              src: "assets/02_Evidence/34_5B_Cartridges.jpg",
              caption: "Box of live brass rifle cartridges swapped out earlier in the desk drawer"
            },
            {
              src: "assets/02_Evidence/35_5B_Recorder.jpg",
              caption: "Concealed voice-activated recorder mounted beneath the desk"
            },
            {
              src: "assets/02_Evidence/36_5B_Safe.jpg",
              caption: "Combination wall safe dialed repeatedly between 10:44 PM and 10:47 PM (index card lists a 20-year-old VHS cassette titled “Greenhouse Fire Statement: Celeste Vance”)"
            }
          ],
          table: {
            headers: ["Time", "Voice-Activated Audio Recording"],
            rows: [
              { time: "10:39 PM", text: "Sound of Study door opening" },
              { time: "10:42 PM", text: "Red Rose's voice (Celeste Vance): “Poured it out... You actually poured it out.”" },
              { time: "10:44 PM–10:47 PM", text: "Repeated dialing and clicking of a combination safe" },
              { time: "10:48 PM", text: "A muffled BANG in the distance. Red Rose: “What was that sound?”" },
              { time: "10:55 PM", text: "Red Rose: “Forget it.” Sound of door closing" }
            ]
          },
          content: [],
          timelineEvents: [
            {
              time: "10:42 PM",
              actor: "red",
              text: "Study Audio: Celeste Vance finds her poisoned wine dumped and tries cracking the safe (10:39 PM–10:55 PM)",
              source: "5B"
            },
            {
              time: "10:48 PM",
              actor: "black",
              highlight: true,
              text: "10:48 PM Loud BANG echoes across the manor: Celeste Vance reacts live on the Study recorder!",
              source: "5B"
            }
          ]
        }
      }
    },
    {
      id: "loc6",
      num: 6,
      name: "Primary Bedroom (2F)",
      zone: "2F East Corridor (Grand Staircase & Unmonitored Service Stairs)",
      sceneImage: "assets/03_Scenes/S09_Primary_Bedroom.jpg",
      mapPos: { x: 650, y: 70, w: 185, h: 105 },
      rfid: false,
      cctv: "CAM-03",
      cards: {
        A: {
          id: "6A",
          shortLabel: "Smart Pill Dispenser",
          title: "Primary Bedroom: Smart Pill Dispenser",
          tags: ["#WhiteMask", "#Timeline"],
          images: [
            {
              src: "assets/02_Evidence/37_6A_Dispenser.jpg",
              caption: "Biometric nightstand pill dispenser unlocked by Dr. Simon Hale's live fingerprint at 10:43 PM and 10:51 PM"
            },
            {
              src: "assets/02_Evidence/38_6A_Prescription.jpg",
              caption: "Pills inside the 11:30 PM bedtime compartment do not match Arthur Ashford's prescription, and none are missing"
            }
          ],
          content: [],
          timelineEvents: [
            {
              time: "10:43 PM",
              actor: "white",
              conflict: true,
              text: "2F Primary Bedroom: Dr. Simon Hale's fingerprint unlocks the pill dispenser (and again at 10:51 PM: directly overlapping the Greenhouse White Rose!)",
              source: "6A"
            }
          ]
        },
        B: {
          id: "6B",
          shortLabel: "Hidden File: Twenty Years Ago",
          title: "Primary Bedroom: Hidden File ‘Twenty Years Ago’",
          tags: ["#20YearsAgo", "#RedMask", "#WhiteMask", "#BlackMask", "#YellowMask", "#PinkMask"],
          images: [
            {
              src: "assets/02_Evidence/39_6B_Folder.jpg",
              caption: "Ribbon-tied folder labeled “Twenty Years Ago” concealed inside a hidden compartment of the headboard."
            },
            {
              src: "assets/02_Evidence/40_6B_Reports.jpg",
              caption: "Death Certificate signed by Dr. Simon Hale (Clara Linwood: accidental smoke inhalation) & Fire Case Closure Report signed by Officer Marcus Cole (aged wiring; responsible party: electrician Thomas Fletcher)."
            },
            {
              src: "assets/02_Evidence/41_6B_Testimony.jpg",
              caption: "Witness Statement signed by Celeste Vance (“I saw that the greenhouse door was open.”) clipped beside her debut film contract."
            },
            {
              src: "assets/02_Evidence/42_6B_Drawing.jpg",
              caption: "A child's crayon drawing of a man holding a large golden key outside a burning glasshouse, signed “Little Julian”."
            },
            {
              src: "assets/02_Evidence/43_6B_Memo.jpg",
              caption: "Arthur Ashford's handwritten memo: “Linwood's daughter was taken in by relatives and changed her surname. No need to search further.”"
            }
          ],
          content: [],
          timelineEvents: []
        }
      }
    },
    {
      id: "loc7",
      num: 7,
      name: "Rooftop & 2F North Balcony",
      zone: "Upper Vantage Points (Roof Above Music Room · North Balcony Over Garden Path)",
      sceneImage: "assets/03_Scenes/S10_Rooftop.jpg",
      secondarySceneImage: "assets/03_Scenes/S11_North_Balcony.jpg",
      mapPos: { x: 235, y: 70, w: 360, h: 105 },
      rfid: false,
      cctv: "CAM-04 (below)",
      cards: {
        A: {
          id: "7A",
          shortLabel: "Rooftop Platform",
          title: "Rooftop Platform (Directly Above Music Room)",
          tags: ["#BlackMask", "#10:48 PM_Shot"],
          images: [
            {
              src: "assets/03_Scenes/S10_Rooftop.jpg",
              caption: "Rooftop parapet directly above the Music Room facing the Glass Greenhouse"
            },
            {
              src: "assets/02_Evidence/44_7A_Casing.jpg",
              caption: "Spent crimped BLANK cartridge casing beside the stone parapet"
            },
            {
              src: "assets/02_Evidence/45_7A_Rifle.jpg",
              caption: "Scoped rifle discarded nearby bearing Marcus Cole's fingerprints"
            },
            {
              src: "assets/02_Evidence/46_7A_Magazine.jpg",
              caption: "Remaining rounds inside the magazine are all blank cartridges"
            }
          ],
          content: [],
          timelineEvents: []
        },
        B: {
          id: "7B",
          shortLabel: "2F North Balcony",
          title: "2F North Balcony (Overlooking Garden Path)",
          tags: ["#YellowMask", "#WhiteMask"],
          images: [
            {
              src: "assets/03_Scenes/S11_North_Balcony.jpg",
              caption: "2F North Balcony looking straight down onto the dim Garden Path Arthur walked back from the Greenhouse around 10:55 PM every night"
            },
            {
              src: "assets/02_Evidence/47_7B_Urn.jpg",
              caption: "Empty stone ring on the balustrade where an ornamental stone urn went missing"
            },
            {
              src: "assets/02_Evidence/48_7B_Debris.jpg",
              caption: "Shattered stone urn debris scattered across the Garden Path below"
            },
            {
              src: "assets/02_Evidence/49_7B_Crowbar.jpg",
              caption: "Iron crowbar stashed in the corner of the balcony"
            },
            {
              src: "assets/02_Evidence/50_7B_Cufflink.jpg",
              caption: "Fallen gold cufflink embossed with the Ashford family crest in stone dust"
            }
          ],
          content: [],
          timelineEvents: []
        }
      }
    },
    {
      id: "loc8",
      num: 8,
      name: "Tool Shed",
      zone: "Rear Grounds (~5-min walk from Greenhouse · Single RFID Door)",
      sceneImage: "assets/03_Scenes/S12_Tool_Shed.jpg",
      mapPos: { x: 460, y: 420, w: 165, h: 110 },
      rfid: true,
      cctv: null,
      cards: {
        A: {
          id: "8A",
          shortLabel: "Smashed Glass Cabinet",
          title: "Tool Shed: Smashed Glass Cabinet",
          tags: ["#PinkMask", "#Timeline"],
          images: [
            {
              src: "assets/02_Evidence/51_8A_Cabinet.jpg",
              caption: "Smashed glass cabinet that housed the long-handled garden shears"
            },
            {
              src: "assets/02_Evidence/52_8A_Shards.jpg",
              caption: "Fresh bloodstains on the jagged broken glass"
            },
            {
              src: "assets/02_Evidence/53_8A_Alarm.jpg",
              caption: "Vibration alarm log triggered at 10:47 PM (cabinet was intact at Martha Hayes's 10:00 PM check)"
            }
          ],
          content: [],
          timelineEvents: [
            {
              time: "10:47 PM",
              actor: "pink",
              text: "Tool Shed vibration alarm triggered: glass cabinet smashed open (5-min walk from Greenhouse!)",
              source: "8A"
            }
          ]
        },
        B: {
          id: "8B",
          shortLabel: "Back of the Shelf",
          title: "Tool Shed: Back of the Shelf",
          tags: ["#PinkMask", "#20YearsAgo"],
          images: [
            {
              src: "assets/02_Evidence/54_8B_Wire.jpg",
              caption: "Rolls of floral wire and a snipped spool of braided copper-core bonsai wire on the shelf"
            },
            {
              src: "assets/02_Evidence/55_8B_Notes.jpg",
              caption: "“My father Thomas Fletcher was NOT an arsonist. The greenhouse padlock was locked from the OUTSIDE. Clara Linwood also had a daughter: fourteen years old at the time. Where is she now?”"
            }
          ],
          content: [],
          timelineEvents: []
        }
      }
    }
  ],

  archives: [
    {
      id: "F1",
      type: "archive",
      title: "Manor RFID Mask Chip Log",
      tags: ["#Masks", "#Timeline", "#WhiteMask", "#BlueMask"],
      summary: "Complete RFID mask scan timestamps across all sensor doors (10:28 PM–11:17 PM)",
      images: [
        {
          src: "assets/02_Evidence/26_4A_Chip.jpg",
          caption: "Door sensors recognize only the RFID chip embedded inside each porcelain mask"
        },
        {
          src: "assets/03_Scenes/S13_West_Terrace.jpg",
          caption: "Blind Spot: West Covered Terrace has no RFID sensors or cameras"
        },
        {
          src: "assets/03_Scenes/S15_Service_Stairs.jpg",
          caption: "Blind Spot: Service Stairs have no RFID sensors"
        }
      ],
      table: {
        headers: ["Time", "Mask Chip Read", "Location & Direction"],
        rows: [
          { time: "10:28 PM", mask: "Blue Rose", text: "Music Room: IN" },
          { time: "10:33 PM", mask: "The Gardener", text: "The Study: OUT" },
          { time: "10:33 PM", mask: "White Rose", text: "Cloakroom: IN" },
          { time: "10:36 PM", mask: "The Gardener", text: "Glass Greenhouse: IN" },
          { time: "10:39 PM", mask: "Red Rose", text: "The Study: IN" },
          { time: "10:41 PM", mask: "White Rose", text: "Glass Greenhouse: IN" },
          { time: "10:44 PM", mask: "Pink Rose", text: "Tool Shed: IN" },
          { time: "10:49 PM", mask: "Pink Rose", text: "Tool Shed: OUT" },
          { time: "10:53 PM", mask: "White Rose", text: "Glass Greenhouse: OUT" },
          { time: "10:56 PM", mask: "Red Rose", text: "The Study: OUT" },
          { time: "11:02 PM", mask: "Blue Rose", text: "Music Room: OUT" },
          { time: "11:05 PM", mask: "White Rose", text: "Cloakroom: OUT" },
          { time: "11:14 PM", mask: "Pink Rose", text: "Glass Greenhouse: IN" },
          { time: "11:17 PM", mask: "Pink Rose", text: "Glass Greenhouse: OUT" }
        ]
      },
      content: [
        "System Note: Doorway sensors recognize ONLY the chip inside each mask. Interior doors remain unlocked and merely log passes; the Glass Greenhouse and Tool Shed require clearance. After 10:00 PM, the Glass Greenhouse unlocks ONLY for Gardener, White Rose, and Pink Rose chips.",
        "Unmonitored Areas (NO RFID sensors): West Covered Terrace, Cloakroom side door, Service Stairs, 2F North Balcony, and Rooftop."
      ],
      timelineEvents: [
        { time: "10:28 PM", actor: "blue", text: "RFID Log: Blue Rose mask enters Music Room (exits 11:02 PM)", source: "F1" },
        { time: "10:33 PM", actor: "white", text: "RFID Log: White Rose mask enters Cloakroom (exits 11:05 PM)", source: "F1" },
        { time: "10:39 PM", actor: "red", text: "RFID Log: Red Rose mask enters The Study (exits 10:56 PM)", source: "F1" },
        { time: "10:44 PM", actor: "pink", text: "RFID Log: Pink Rose mask enters Tool Shed (exits 10:49 PM)", source: "F1" }
      ]
    },
    {
      id: "F2",
      type: "archive",
      title: "Music Room Corridor Security Footage (CAM-02)",
      tags: ["#CCTV", "#MusicRoom", "#BlueMask"],
      summary: "Hallway camera outside the Music Room glass doors (10:28 PM–11:02 PM, no audio)",
      images: [
        {
          src: "assets/03_Scenes/S06_Music_Room.jpg",
          caption: "Music Room interior beyond the corridor glass doors (CAM-02 films hallway only, no audio)"
        },
        {
          src: "assets/06_CCTV/Archives/F2_Music_Room_Hall.jpg",
          tallStrip: true,
          caption: "CAM-02 Timestamped Footage Strip: 10:28 PM Blue Rose enters · 10:45 PM Housekeeper brings tea · 11:02 PM Blue Rose steps over tray"
        }
      ],
      table: {
        headers: ["Time", "CAM-02 Footage Log"],
        rows: [
          { time: "10:28 PM", text: "Blue Rose mask enters the Music Room from the corridor." },
          { time: "10:45 PM", text: "Housekeeper Martha Hayes pauses outside the door with a tea tray and leaves after ~1 minute." },
          { time: "11:02 PM", text: "Blue Rose mask steps out of the Music Room, stepping over the tea tray on the floor." }
        ]
      },
      content: [
        "Note: Nobody else entered or exited via the corridor during this period. The camera cannot see inside the room and records no sound."
      ],
      timelineEvents: [
        { time: "10:45 PM", actor: "housekeeper", text: "CAM-02: Martha Hayes delivers hot tea outside the Music Room corridor door", source: "F2" }
      ]
    },
    {
      id: "F3",
      type: "archive",
      title: "2F East Corridor Security Footage (CAM-03)",
      tags: ["#CCTV", "#WhiteMask", "#Timeline"],
      summary: "Unmasked ~185 cm (6'1\") figure entering Primary Bedroom via Service Stairs",
      images: [
        {
          src: "assets/03_Scenes/S16_East_Corridor.jpg",
          caption: "2F East Corridor outside the Primary Bedroom monitored by CAM-03"
        },
        {
          src: "assets/06_CCTV/Archives/F3_East_Hall.jpg",
          tallStrip: true,
          caption: "CAM-03 Timestamped Footage Strip: 10:37 PM unmasked ~185 cm figure enters · 10:56 PM figure exits"
        },
        {
          src: "assets/03_Scenes/S15_Service_Stairs.jpg",
          caption: "Unmonitored Service Stairs emerging onto the second floor"
        }
      ],
      table: {
        headers: ["Time", "CAM-03 Footage Log"],
        rows: [
          { time: "10:37 PM", text: "An UNMASKED person comes up from the Service Stairs with cloak hood pulled low, shielding their face with one gloved hand, and enters the Primary Bedroom. Judged against the doorframe, height is approximately 185 cm (6'1\")." },
          { time: "10:56 PM", text: "The same figure leaves the Primary Bedroom." }
        ]
      },
      content: [],
      timelineEvents: [
        {
          time: "10:37 PM",
          actor: "white",
          text: "CAM-03: Unmasked ~185 cm (6'1\") figure enters 2F Primary Bedroom via Service Stairs (leaves 10:56 PM)",
          source: "F3"
        }
      ]
    },
    {
      id: "F4",
      type: "archive",
      title: "Garden Path Security Footage (CAM-04)",
      tags: ["#CCTV", "#WhiteMask", "#YellowMask", "#Timeline"],
      summary: "White Rose wearer height measured at 162–170 cm (5'4\"–5'7\") & falling stone urn!",
      images: [
        {
          src: "assets/03_Scenes/S14_Garden_Path.jpg",
          caption: "CAM-04 angle along the lantern-lit Garden Path directly below the 2F North Balcony"
        },
        {
          src: "assets/06_CCTV/Archives/F4_Garden_Path.jpg",
          tallStrip: true,
          caption: "CAM-04 Timestamped Footage Strip: 10:34 PM Bronze Mask · 10:38 PM White Rose (162–170 cm) · 10:56 PM stone urn shatters beside returning figure"
        },
        {
          src: "assets/02_Evidence/48_7B_Debris.jpg",
          caption: "Shattered stone urn debris where it crashed beside the returning figure at 10:56 PM"
        }
      ],
      table: {
        headers: ["Time", "CAM-04 Footage Log"],
        rows: [
          { time: "10:34 PM", text: "Bronze Mask walks down the path toward the Glass Greenhouse." },
          { time: "10:38 PM", text: "White Rose Mask walks down the path toward the Glass Greenhouse." },
          { time: "10:56 PM", text: "White Rose Mask returns along the path; suddenly a heavy stone urn plummets from above and shatters right beside them! The person glances up at the balcony, then hurries toward the WEST side of the main house." }
        ]
      },
      content: [
        "Reference Measurement: Calibrated against the stone garden lantern, the person wearing the White Rose mask stands approximately 162–170 cm (5'4\"–5'7\") tall."
      ],
      timelineEvents: [
        {
          time: "10:38 PM",
          actor: "blue",
          conflict: true,
          text: "CAM-04: White Rose impostor (height only 162–170 cm / 5'4\"–5'7\"!) walks toward Glass Greenhouse",
          source: "F4"
        },
        {
          time: "10:56 PM",
          actor: "yellow",
          highlight: true,
          text: "CAM-04: Heavy stone urn falls from 2F North Balcony, narrowly missing the White Rose impostor: who hurries toward the West Wing!",
          source: "F4"
        }
      ]
    },
    {
      id: "F6",
      type: "archive",
      title: "Newspaper Clipping & Photo (20 Years Ago)",
      tags: ["#20YearsAgo", "#BlueMask"],
      summary: "Breeder Clara Linwood's fatal fire, 'Colorless' Gold Medal, and her 14-year-old daughter holding a 'JUNIOR' trophy",
      images: [
        {
          src: "assets/02_Evidence/57_F6_Clipping.jpg",
          caption: "“Rose Manor's greenhouse caught fire last night; rose breeder Clara Linwood tragically perished. Manor owner Arthur Ashford stated he will carry on completing the new cultivar she helped breed. Three months later, the new variety ‘Colorless’ won the Gold Medal at the International Flower Exposition.”"
        },
        {
          src: "assets/02_Evidence/56_F6_Photo.jpg",
          caption: "Clara Linwood embracing her 14-year-old daughter, who holds a trophy engraved 'JUNIOR'"
        },
        {
          src: "assets/02_Evidence/58_F6_Rose.jpg",
          caption: "The Gold-Medal near-transparent white rose 'Colorless' (nursery #L-06)"
        },
        {
          src: "assets/08_English_Props/03_Archives/F6_Photo_Front.jpg",
          fit: "contain",
          caption: "Archival photograph front: Clara Linwood and her daughter holding the 'JUNIOR' trophy"
        },
        {
          src: "assets/08_English_Props/03_Archives/F6_Photo_Reverse.jpg",
          fit: "contain",
          caption: ""
        }
      ],
      content: [],
      timelineEvents: []
    }
  ],

  confrontations: [
    {
      id: "conf_housekeeper",
      target: "housekeeper",
      triggers: ["2A"],
      title: "Confrontation Card · Housekeeper Martha Hayes",
      summary: "The exact same wrong note & half-beat pause in Movement II happened TWICE: and the piano didn't flinch at the gunshot!",
      images: [
        {
          src: "assets/07_Story/Opening/N06_Cold_Tea.jpg",
          caption: "10:45 PM: Martha Hayes outside the Music Room glass doors seeing the Blue Rose mask reflected in the piano lid"
        },
        {
          src: "assets/02_Evidence/11_2A_Tea.jpg",
          caption: "The untouched teacup outside the Music Room glass doors"
        },
        {
          src: "assets/02_Evidence/62_Intro_Key.jpg",
          caption: "Martha Hayes has served at Rose Manor for twenty-two years"
        }
      ],
      content: [
        "“The tea... Yes, she ordinarily loves drinking hers piping hot, yet tonight she didn't touch a drop.”",
        "“You're asking about the piano music? I've heard her practice that suite over a hundred times. During tonight's first recital, she hit one wrong note in the second movement and paused for half a beat: my heart skipped for her. What's strange is... when I brought tea at 10:45 PM, she made that exact same mistake again. The very same spot, the very same half-beat pause.”",
        "“And that loud ‘BANG’: it came right off the roof above the Music Room, rattling the porcelain lid on my teacup, yet the piano music didn't falter for even an instant.”"
      ],
      timelineEvents: []
    },
    {
      id: "conf_red",
      target: "red",
      triggers: ["5A", "5B"],
      title: "Confrontation Card · Red Rose (Celeste Vance)",
      summary: "Confesses poisoning Arthur's wine at 10:15 PM and sneaking into The Study to find the 20-year-old perjury VHS tape",
      images: [
        {
          src: "assets/02_Evidence/64_Red_Video.jpg",
          caption: "The twenty-year-old VHS cassette Arthur Ashford held over Celeste Vance"
        },
        {
          src: "assets/02_Evidence/32_5A_Glass.jpg",
          caption: "The lipstick-stained wine goblet whose contents Arthur dumped into the flowerpot"
        }
      ],
      content: [
        "“Fine, I put something in his wine. He took the goblet, smiled and said, ‘Thank you, Red Rose,’ and set it aside. Later I slipped into the Study hoping to find that old video cassette he held over me, only to see all the wine poured into the flowerpot. He knew all along.”",
        "“That tape is from twenty years ago. On the recording, I told him to his face that the greenhouse door was padlocked shut. To the police, I testified it stood open.”"
      ],
      timelineEvents: [
        {
          time: "10:15 PM",
          actor: "red",
          text: "Celeste Vance offers poisoned wine to Arthur Ashford (he sees through it and pours it into the Study planter)",
          source: "conf_red"
        }
      ]
    },
    {
      id: "conf_white",
      target: "white",
      triggers: ["3B", "6A"],
      title: "Confrontation Card · White Rose (Dr. Simon Hale)",
      summary: "Confesses leaving his mask in the Cloakroom to swap Arthur's bedtime pills: and finding the strap shortened around 11:00 PM!",
      images: [
        {
          src: "assets/02_Evidence/37_6A_Dispenser.jpg",
          caption: "Dr. Hale used his fingerprint at 10:43 PM & 10:51 PM to swap the 11:30 PM bedtime pills"
        },
        {
          src: "assets/02_Evidence/20_3A_Buckle.jpg",
          caption: "When Dr. Hale returned, someone had shortened his mask strap"
        }
      ],
      content: [
        "“I swapped his bedtime medication. That note warned me the mask chip leaves an access log, so I took off my mask in the Cloakroom and went up via the Service Stairs. When I came back around 11:00 PM, the mask was still in the same spot: except when I tried putting it on, it was too tight to buckle. Someone had shortened the strap.”",
        "“He trusted me: trusted me enough that every single time I gave him neck therapy, he sat with his back to me, unbuttoned his collar, and closed his eyes. So whoever put on my mask could stand right behind him.”"
      ],
      timelineEvents: []
    },
    {
      id: "conf_black",
      target: "black",
      triggers: ["7A"],
      title: "Confrontation Card · Black Rose (Marcus Cole)",
      summary: "Confesses firing from the rooftop at 10:48 PM: through his scope, 'White Rose' had narrow shoulders and wasn't tall Dr. Hale!",
      images: [
        {
          src: "assets/02_Evidence/45_7A_Rifle.jpg",
          caption: "Through the rifle scope at 10:48 PM, the 'White Rose' behind Arthur had narrow shoulders"
        }
      ],
      content: [
        "“I fired that shot: 10:48 PM, from the rooftop. Through my scope I saw two people inside the Greenhouse: the Gardener sitting on a low stool, and White Rose standing behind him. The instant my rifle cracked, the Gardener toppled forward. Right up until now, I thought I killed him.”",
        "“Blanks?... Then why did he fall? Wait, Simon Hale towers over Arthur by half a head. That person standing in my scope had narrow shoulders. That wasn't Simon Hale.”"
      ],
      timelineEvents: [
        {
          time: "10:48 PM",
          actor: "black",
          highlight: true,
          text: "Marcus Cole fires blank rifle from rooftop: sees narrow-shouldered 'White Rose' behind Arthur right as Arthur collapses!",
          source: "conf_black"
        }
      ]
    },
    {
      id: "conf_yellow",
      target: "yellow",
      triggers: ["7B"],
      title: "Confrontation Card · Yellow Rose (Julian Ashford)",
      summary: "Confesses pushing the stone urn at 10:56 PM: nearly hitting a light-footed 'White Rose' heading toward the Music Room!",
      images: [
        {
          src: "assets/02_Evidence/47_7B_Urn.jpg",
          caption: "Julian pried the balustrade urn loose starting at 10:40 PM"
        },
        {
          src: "assets/02_Evidence/50_7B_Cufflink.jpg",
          caption: "Julian's Ashford-crest cufflink dropped beside the balcony crowbar"
        }
      ],
      content: [
        "“I pushed the stone urn. I started prying it loose at 10:40 PM until my hands blistered: my uncle walks that path back from the Greenhouse every single night. At 10:56 PM, a black cloak came along below; I shoved it without seeing clearly. Missed. That person looked up: it was a White Rose mask. I bolted back to the smoking parlor in panic.”",
        "“Their footsteps were light: didn't walk like a man. And they didn't return toward the front doors; they headed off toward the Music Room side.”"
      ],
      timelineEvents: [
        {
          time: "10:40 PM",
          actor: "yellow",
          text: "Julian Ashford begins prying the stone urn loose on the 2F North Balcony (pushes it at 10:56 PM)",
          source: "conf_yellow"
        }
      ]
    },
    {
      id: "conf_pink",
      target: "pink",
      triggers: ["8A"],
      title: "Confrontation Card · Pink Rose (Sophie Fletcher)",
      summary: "Confesses smashing the Tool Shed cabinet & stabbing Arthur at 11:14 PM: when he was already motionless on wet gravel!",
      images: [
        {
          src: "assets/02_Evidence/52_8A_Shards.jpg",
          caption: "Sophie cut her palm smashing the Tool Shed cabinet at 10:47 PM"
        },
        {
          src: "assets/02_Evidence/60_F5_Handle.jpg",
          caption: "Sophie's blood transferred onto the shear handle at 11:14 PM"
        }
      ],
      content: [
        "“I was the one who plunged the shears in. I smashed the Tool Shed cabinet and sliced my hand open. I stood out in the backyard for a long time before steeling my nerve. When I stepped inside at 11:14 PM, he was already lying face-down on the ground, everything around him soaking wet. I thought he had passed out drunk, closed my eyes, and stabbed down. He didn't make a sound: barely even bled.”",
        "“My father's name was Thomas Fletcher. He took the blame for the Gardener's fire and died of illness in prison. I originally came here looking for evidence.”"
      ],
      timelineEvents: []
    },
    {
      id: "conf_blue_1",
      target: "blue",
      triggers: ["5A"],
      title: "Confrontation Card · Blue Rose I (The Knife in the Bench)",
      summary: "Admits the knife in the piano bench was hers, claiming she 'bowed to fate and gave up' once it vanished (Note: Suspect may still conceal deeper guilt!)",
      images: [
        {
          src: "assets/02_Evidence/63_5A_Knife.jpg",
          caption: "The knife inside the piano bench confiscated earlier by Arthur Ashford"
        }
      ],
      content: [
        "“The knife inside the piano bench? It was mine. I admit it: I thought about killing him too. After dinner, when the knife was gone, I told myself that must be providence. So I gave up, sat down, and played the piano.”",
        "“Detective, someone who wanted to kill and someone who actually killed are not the same.”"
      ],
      timelineEvents: []
    },
    {
      id: "conf_blue_2",
      target: "blue",
      triggers: ["2B", "4B"],
      title: "Confrontation Card · Blue Rose II (Auto-Player & Stand #8)",
      summary: "Confronted with the auto-player log, Stand #8, and the repeated wrong note, she falls silent and smiles faintly",
      images: [
        {
          src: "assets/02_Evidence/17_2B_Player_Piano.jpg",
          caption: "The auto-player grand piano replayed her exact 8:40 PM wrong note at 10:45 PM"
        },
        {
          src: "assets/02_Evidence/29_4B_Stand.jpg",
          caption: "Mannequin Stand #8 wore her Blue Rose mask before the glossy piano lid"
        }
      ],
      content: [
        "She stays silent for a long time, her fingertips tapping lightly against her knee as though playing a piece without sound.",
        "“The auto-player? That's used for practice. Perhaps I forgot to switch it off.”",
        "You ask her why the second movement went wrong twice: and in the exact same way.",
        "She smiles faintly: “You listened very carefully. What a shame... he never once listened closely.”"
      ],
      timelineEvents: []
    }
  ],

  hints: [
    {
      id: "H1_TIMELINE",
      cost: 1,
      isTimelineUnlock: true,
      title: "Hint 1 · Unlock Synchronized Master Timeline (-1 pt)",
      text: "Unlocked! Open your Evidence Collection page to view the live chronological Master Timeline, which automatically organizes every timestamped clue you have read and expands as you uncover more."
    },
    {
      id: "H2_MASKS",
      cost: 1,
      title: "Hint 2 · Masks & Hidden Schemes (-1 pt)",
      text: "Manor door sensors and security cameras recognize mask chips and mask colors, yet cannot see the human beings behind them. Meanwhile, several guests are lying about 10:30 PM to 11:00 PM only to hide separate failed schemes of their own."
    }
  ],

  pairingOptions: {
    masks: [
      { id: "own", label: "Wore Own Assigned Mask" },
      { id: "none", label: "Wore NO Mask (Left in Cloakroom)" },
      { id: "white_stolen", label: "Borrowed WHITE ROSE Mask!" }
    ],
    locations: [
      { id: "study", label: "1F The Study" },
      { id: "bedroom", label: "2F Primary Bedroom" },
      { id: "roof", label: "Rooftop Above Music Room" },
      { id: "balcony", label: "2F North Balcony" },
      { id: "toolshed", label: "Tool Shed (10:44 PM–10:49 PM) → Greenhouse (11:14 PM)" },
      { id: "greenhouse_kill", label: "Music Room → Cloakroom → Glass Greenhouse (10:41 PM–10:53 PM)!" }
    ],
    crimes: [
      { id: "poison", label: "Searching Study for perjury VHS tape (10:15 PM poisoned wine dumped)" },
      { id: "pills", label: "Swapping 11:30 PM bedtime pills in Primary Bedroom (victim died earlier)" },
      { id: "sniper", label: "Firing scoped rifle from rooftop at 10:48 PM (magazine swapped to blanks)" },
      { id: "planter", label: "Prying & pushing stone urn from 2F Balcony at 10:56 PM (missed killer)" },
      { id: "shears", label: "Smashing Tool Shed cabinet for shears at 10:47 PM (stabbed corpse at 11:14 PM)" },
      { id: "piano_wire", label: "TRUE KILLER: Strangled with bass piano string + Stand #8 / Auto-Player alibi!" }
    ],
    solution: {
      red: { mask: "own", loc: "study", crime: "poison" },
      white: { mask: "none", loc: "bedroom", crime: "pills" },
      black: { mask: "own", loc: "roof", crime: "sniper" },
      yellow: { mask: "own", loc: "balcony", crime: "planter" },
      pink: { mask: "own", loc: "toolshed", crime: "shears" },
      blue: { mask: "white_stolen", loc: "greenhouse_kill", crime: "piano_wire" }
    }
  },

  // Official 13-Point Final Verdict Rubric (4 Questions)
  indictmentRubric: {
    maxPoints: 13,
    q1: {
      title: "1. Who killed the Gardener Arthur Ashford?",
      accompliceTitle: "2. Was there an accomplice?",
      points: 5,
      accomplicePoints: 2,
      correct: "blue",
      correctAccomplice: "none",
      options: [
        { id: "red", text: "Red Rose · Celeste Vance" },
        { id: "white", text: "White Rose · Dr. Simon Hale" },
        { id: "black", text: "Black Rose · Marcus Cole" },
        { id: "yellow", text: "Yellow Rose · Julian Ashford" },
        { id: "blue", text: "Blue Rose · Elena Ward" },
        { id: "pink", text: "Pink Rose · Sophie Fletcher" }
      ],
      accompliceOptions: [
        { id: "none", text: "No accomplice: the killer acted alone" },
        { id: "red", text: "Red Rose · Celeste Vance" },
        { id: "white", text: "White Rose · Dr. Simon Hale" },
        { id: "black", text: "Black Rose · Marcus Cole" },
        { id: "yellow", text: "Yellow Rose · Julian Ashford" },
        { id: "blue", text: "Blue Rose · Elena Ward" },
        { id: "pink", text: "Pink Rose · Sophie Fletcher" },
        { id: "housekeeper", text: "Housekeeper · Martha Hayes" }
      ]
    },
    q2: {
      title: "3. Which mask was the killer actually wearing during the crime?",
      points: 3,
      correct: "white",
      maskOptions: [
        { id: "red", text: "Red Rose Mask (Celeste Vance's)" },
        { id: "white", text: "White Rose Mask (Dr. Simon Hale's)", correct: true },
        { id: "black", text: "Black Rose Mask (Marcus Cole's)" },
        { id: "yellow", text: "Yellow Rose Mask (Julian Ashford's)" },
        { id: "blue", text: "Blue Rose Mask (Elena Ward's)" },
        { id: "pink", text: "Pink Rose Mask (Sophie Fletcher's)" },
        { id: "bronze", text: "Flowerless Bronze Mask (Arthur Ashford's)" },
        { id: "none", text: "No mask worn" }
      ]
    },
    q3: {
      title: "4. What was the true cause of death?",
      points: 3,
      correct: "piano_wire",
      options: [
        { id: "shears", text: "Stabbed in the back with garden shears" },
        { id: "piano_wire", text: "Asphyxiation / strangulation" },
        { id: "poison_wine", text: "Poisoned vintage red wine" },
        { id: "suicide", text: "Staged suicide (self-inflicted wound)" }
      ]
    }
  },

  truthReveal: {
    heroImage: "assets/07_Story/Truth_Spoilers/T06_Colorless.jpg",
    confessionImage: "assets/07_Story/Truth_Spoilers/T05_Confession.jpg",
    alibiTrickImage: "assets/07_Story/Truth_Spoilers/T04_The_Double.jpg",
    reconstructionMap: "assets/04_Maps/Host_Only/M04_HOST_ONLY_Reconstruction.jpg",
    flashbackImages: [
      {
        src: "assets/07_Story/Truth_Spoilers/T01_The_Fire.jpg",
        caption: "Twenty Years Ago: The midnight fire that consumed Rose Manor's original breeding glasshouse"
      },
      {
        src: "assets/07_Story/Truth_Spoilers/T02_The_Key.jpg",
        caption: "The Secret Behind ‘Colorless’: Arthur Ashford locking the burning greenhouse door from the outside"
      }
    ],
    corePrinciple:
      "Design Core: Every suspect's proof of guilt is simultaneously their proof of innocence. Five people lied to conceal five failed murder attempts: proving them guilty of attempted murder proves they had no window to strangle Arthur Ashford. Only Blue Rose volunteered ‘I thought about killing him, then gave up’ while possessing zero physical proof of where she stood.",
    motivesTable: [
      {
        rose: "Red · Celeste Vance",
        motive: "Blackmailed for 20 years by Arthur's VHS tape of her fire perjury",
        attempt: "Offered poisoned wine at 10:15 PM; searched Study safe 10:39 PM–10:55 PM",
        whyFailed: "Arthur foresaw it and poured the goblet into the windowsill planter",
        image: "assets/07_Story/Truth_Spoilers/T03A_Red_Wine.jpg",
        caption: "10:15 PM · Red Rose (Celeste Vance) offers the poisoned goblet"
      },
      {
        rose: "White · Dr. Simon Hale",
        motive: "Coerced via the fake 20-yr death certificate into ongoing medical fraud",
        attempt: "Swapped the 11:30 PM bedtime capsules with lethal pills (10:43 PM & 10:51 PM)",
        whyFailed: "Arthur never lived until his 11:30 PM medication hour",
        image: "assets/07_Story/Truth_Spoilers/T03B_White_Pills.jpg",
        caption: "10:43 PM & 10:51 PM · Unmasked White Rose (Dr. Simon Hale) swaps the 11:30 PM pills"
      },
      {
        rose: "Black · Marcus Cole",
        motive: "Arthur threatened to expose his bribed fire report and implicate Celeste",
        attempt: "Fired a scoped rifle from the Music Room rooftop at 10:48 PM",
        whyFailed: "Arthur had already swapped his live magazine for crimped blanks",
        image: "assets/07_Story/Truth_Spoilers/T03C_Black_Rooftop.jpg",
        caption: "10:48 PM · Black Rose (Marcus Cole) fires a blank round from the rooftop"
      },
      {
        rose: "Yellow · Julian Ashford",
        motive: "Drowning in debts in three quarters and about to be disinherited at midnight",
        attempt: "Pushed a heavy stone urn off the 2F North Balcony at 10:56 PM",
        whyFailed: "Targeted the wrong masked figure and missed the returning killer by inches",
        image: "assets/07_Story/Truth_Spoilers/T03D_Yellow_Balcony.jpg",
        caption: "10:56 PM · Yellow Rose (Julian Ashford) shoves the stone urn from the 2F North Balcony"
      },
      {
        rose: "Pink · Sophie Fletcher",
        motive: "Her father Thomas Fletcher took the fall for Arthur's fire and died in prison",
        attempt: "Smashed Tool Shed cabinet at 10:47 PM; plunged shears into Arthur's back at 11:14 PM",
        whyFailed: "Arthur had already been strangled dead ~25 minutes earlier",
        image: "assets/07_Story/Truth_Spoilers/T03F_Pink_Shears.jpg",
        caption: "11:14 PM · Pink Rose (Sophie Fletcher) stabs an already-dead corpse"
      },
      {
        rose: "Blue · Elena Ward",
        motive: "Arthur padlocked the burning greenhouse 20 years ago, murdering her mother Clara Linwood and stealing L-06 (‘Colorless’)",
        attempt: "Strangled Arthur with an upright piano bass string (10:46 PM–10:49 PM) wearing Dr. Hale's mask",
        whyFailed: "SUCCEEDED (the knife in the piano bench was a decoy so Arthur believed her fangs were pulled)",
        image: "assets/07_Story/Truth_Spoilers/T03E_Blue_Greenhouse.jpg",
        caption: "10:46 PM · Blue Rose (Elena Ward) in White Rose's mask presses tag L-06 into Arthur's palm"
      }
    ],
    hiddenRelationships: [
      "Red & Black: Marcus Cole knew twenty years ago when closing the fire case that Celeste Vance had committed perjury. That shared secret bound them into marriage: and eventually tore them apart.",
      "White & Blue: Elena Ward used wrist-strain appointments with Dr. Simon Hale to study every detail of how he performed cervical therapy behind Arthur's back.",
      "Yellow & Blue: Elena entered Rose Manor three months ago through Julian Ashford's recommendation; Julian never suspected who she truly was.",
      "Pink & Blue: Both women are orphans of that night's fire. ‘Clara Linwood's missing daughter’, whom Sophie Fletcher had been searching for all year, lived under the very same roof.",
      "Housekeeper & Blue: Martha Hayes recognized Clara Linwood's daughter long ago and kept silent. That is why she noticed the untouched hot tea: and remembered that childhood wrong note."
    ],
    monologue: [
      "“Mrs. Hayes told you I missed a note in the second movement,” Blue Rose finally says, her voice serene as the mountain rain tapers off. “When my mother taught me that piece as a child, I always stumbled on that bar. I practiced it for twenty years and never missed it once. Only tonight, with him sitting in the front row applauding, my hand froze for half a beat.”",
      "“I stood behind him wearing the doctor's White Rose mask. He unbuttoned his collar and said: ‘Among so many roses, you alone have no thorns.’”",
      "“I placed that scorched L-06 tag into his palm. His fingers felt the stamped number, and his whole body went rigid. In twenty years, that was the very first time he wanted to turn around and look.”",
      "“I did not let him turn around.”",
      "You ask her why she chose White Rose.",
      "“My mother's death certificate carried his signature.” She looks calmly toward Dr. Simon Hale. “He borrowed my mother's death once. Borrowing his face once seemed only fair.”",
      "Outside the tall windows, the rain stops. Out in the Glass Greenhouse, the twenty-year-old ‘Colorless’ rose is coming into bloom."
    ],
    wrongEnding: {
      title: "Ending: The Empty Piano Bench",
      image: "assets/07_Story/Endings_Spoilers/E01_Empty_Bench.jpg",
      caption: "One month later: an unsigned vinyl pressing of ‘The Winter Rose’ and an empty piano bench",
      text: [
        "Police cruisers wind down the cleared mountain pass, taking away the person your team accused.",
        "One month later, a vinyl record arrives at your door with no return address. The piece is ‘The Winter Rose’. Halfway through the second movement, a single note is played wrong.",
        "Written across the sleeve: “Thank you for your patience.”"
      ]
    },
    moralChoice: {
      prompt:
        "Final Team Choice (Does not affect score): Now that you have found the killer, do you also hand the secret ‘Twenty Years Ago’ dossier over to the police?",
      exposeAll: {
        label: "Hand Over the Entire Dossier (Expose the 20-Year Cover-Up)",
        title: "Ending A: The Final Pruning · A Rose Named Clara Linwood",
        image: "assets/07_Story/Endings_Spoilers/E02_Daybreak.jpg",
        caption: "Daybreak over Rose Manor as six figures step out into the morning light",
        text: [
          "Six figures walk single-file out into the pale morning light. The false death certificate, the buried fire report, the bought witness statement: after twenty years, every lie finally receives its true name.",
          "On the steps, Sophie Fletcher answers a phone call: her father Thomas Fletcher's arson case will be retried.",
          "‘Colorless’ is restored to its original name: ‘Clara Linwood’."
        ]
      },
      killerOnly: {
        label: "Turn In Only the Killer (Withhold the Old File)",
        title: "Ending B: The Final Pruning · The Seventh Mask",
        images: [
          {
            src: "assets/07_Story/Endings_Spoilers/E03_Seventh_Mask.jpg",
            caption: "Blue Rose enters the waiting police car while an ash-grey seventh mask awaits on your seat"
          },
          {
            src: "assets/05_Masks/Ending_Spoilers/M08_Gray_Rosebud.png",
            fit: "contain",
            caption: "The Seventh Mask: ash-grey, crowned by a rosebud not yet open"
          }
        ],
        text: [
          "Blue Rose climbs into the waiting police car without looking back.",
          "Inside the Grand Hall, the remaining five guests slowly pick up their porcelain masks once again.",
          "As you turn to leave, you spot a seventh mask resting on your own seat: ash-grey, the rose upon its brow not yet open."
        ]
      }
    },
    fullChronology: [
      {
        time: "Pre-Banquet",
        text: "Elena Ward trims the final leaf off a recital program into two block-letter decoy notes (for Dr. Simon Hale & Arthur Ashford) and detaches a copper-wound bass string from the old upright piano (her knife in the piano bench was a deliberate decoy)."
      },
      {
        time: "8:40 PM–9:06 PM",
        text: "Elena performs ‘The Winter Rose’ live while recording onto the auto-player grand piano; she stumbles on one note in Movement II."
      },
      {
        time: "9:06 PM–10:28 PM",
        text: "While guests attend the toast and fireworks, Elena wheels Mannequin Stand #8 across the West Covered Terrace into the Music Room. At 10:15 PM Celeste Vance offers poisoned wine, which Arthur later pours into his Study flowerpot."
      },
      {
        time: "10:28 PM–10:32 PM",
        text: "Elena enters the Music Room wearing her Blue Rose mask (10:28 PM), starts the 26-minute auto-playback (10:32 PM), fits her Blue Rose mask onto Stand #8, and slips out via the West Terrace."
      },
      {
        time: "10:33 PM–10:37 PM",
        text: "Dr. Simon Hale enters the Cloakroom, leaves his White Rose mask behind (10:33 PM), and climbs the Service Stairs to the Primary Bedroom (10:37 PM). Arthur enters the Greenhouse (10:36 PM); Elena slips through the Cloakroom's exterior side door, puts on the White Rose mask, and shortens its strap."
      },
      {
        time: "10:39 PM–10:45 PM",
        text: "Celeste Vance enters The Study (10:39 PM). Julian Ashford begins prying the stone urn on the 2F North Balcony (10:40 PM). Elena enters the Greenhouse as ‘White Rose’ (10:41 PM). Dr. Hale opens the pill dispenser first time (10:43 PM). Mrs. Hayes sees ‘Blue Rose’ through the glass door (10:45 PM)."
      },
      {
        time: "10:46 PM–10:49 PM",
        text: "Arthur unbuttons his collar with his back turned to his ‘doctor’. Elena places scorched tag L-06 into his hand and strangles him with the piano bass string. Sophie Fletcher smashes the Tool Shed cabinet (10:47 PM). Marcus Cole fires a blank round from the roof (10:48 PM) right as Arthur topples, believing his bullet killed him."
      },
      {
        time: "10:51 PM–11:02 PM",
        text: "Dr. Hale opens the pill dispenser a second time (10:51 PM). Elena reties Arthur's scarf and leaves the Greenhouse (10:53 PM), narrowly dodges Julian's falling stone urn (10:56 PM), returns the White Rose mask to the Cloakroom (10:57 PM), stashes Stand #8, reattaches the bass string, and exits the Music Room wearing her Blue Rose mask (11:02 PM)."
      },
      {
        time: "11:00 PM–11:40 PM",
        text: "Greenhouse overhead misters spray (11:00 PM–11:05 PM); Dr. Hale retrieves his tightened mask (11:05 PM). Sophie Fletcher stabs an already-dead corpse (11:14 PM). Julian Ashford & Mrs. Hayes discover the body (11:40 PM)."
      }
    ]
  }
};
