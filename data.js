// Rose Manor: Death of the Gardener
// Updated 4-Stage Party Deduction Edition (30 Investigation Points · 16 Deep-Dive Points)
// English Edition using canonical Rose Manor character names & Rose_Manor_Creative artwork

window.ROSE_MANOR_DATA = {
  meta: {
    title: "Rose Manor: Death of the Gardener",
    subtitle: "Six people wanted him dead. Only one succeeded.",
    metaLine: "3–8 Players · ~80 Mins · Play Together Around One Screen",
    startCta: "Begin Investigation",
    heroImage: "assets/03_Scenes/S01_Rose_Manor.jpg",
    gateImage: "assets/03_Scenes/S02_Main_Gate.jpg"
  },

  rules: {
    title: "Case Rules & How to Play",
    bullets: [
      "You are the detectives invited tonight to bear witness.",
      "The Gardener's letter, six envelopes, case brief, and character dossiers are all public and can be reviewed at any time.",
      "All other clues require spending Deep-Dive Points to flip open. Each card costs 1 point, and once flipped it cannot be undone.",
      "There are four stages. When your points for a stage run out, you advance to the next stage and new investigation points appear.",
      "Unflipped investigation points never disappear—you can always come back to them later. Unused points do not carry over.",
      "You cannot inspect every clue in one game. Discuss as a team before you choose."
    ],
    readyCta: "We're Ready",
    stageTable: [
      { stage: "Stage 1", title: "The Body in the Greenhouse", added: 6, available: 6, points: 3, remaining: 3 },
      { stage: "Stage 2", title: "Thorns of the Six Roses", added: 8, available: 11, points: 4, remaining: 7 },
      { stage: "Stage 3", title: "Who Is Lying", added: 10, available: 17, points: 5, remaining: 12 },
      { stage: "Stage 4", title: "The Final Thorn", added: 6, available: 18, points: 4, remaining: 14 }
    ]
  },

  // ================= PUBLIC OPENING CLUES (0 POINTS, ALWAYS AVAILABLE) =================
  publicOpening: {
    gardenerLetter: {
      title: "The Gardener's Letter",
      salutation: "Dear Detectives,",
      paragraphs: [
        "If you are reading this letter, it means I did not live to see midnight.",
        "Tonight, I invited six roses to the manor. I hold six sealed envelopes, and each one concerns the thing its owner fears losing most. I told them: at midnight, I will return five envelopes intact, and cut open one in front of everyone.",
        "None of them knows which envelope will be opened. Therefore, every single one of them has a reason to make sure I do not survive until midnight.",
        "All six envelopes are enclosed with this letter. Look through them first and see what each guest is afraid of.",
        "Please find out, for me, who succeeded."
      ],
      signature: "— The Gardener",
      image: "assets/02_Evidence/01_Intro_Invitation.jpg"
    },

    envelopes: [
      {
        id: "red",
        rose: "Red Rose",
        owner: "Celeste Vance",
        color: "#d93848",
        waxLabel: "RED",
        itemTitle: "Old Video Still",
        visualType: "env_red",
        image: "assets/02_Evidence/64_Red_Video.jpg",
        description: "A frame printed from an old videotape showing a young Celeste Vance speaking into the camera.",
        inImageText: "Written on the back: “She lied to the police.”"
      },
      {
        id: "white",
        rose: "White Rose",
        owner: "Dr. Simon Hale",
        color: "#e6e1d6",
        waxLabel: "WHITE",
        itemTitle: "Old Death Certificate",
        visualType: "env_white",
        image: "assets/08_English_Props/02_Search/6B_01_Certificate.jpg",
        description: "An old death certificate from twenty years ago, neatly folded inside.",
        inImageText: "Signature: Dr. Simon Hale"
      },
      {
        id: "black",
        rose: "Black Rose",
        owner: "Marcus Cole",
        color: "#8c96a6",
        waxLabel: "BLACK",
        itemTitle: "Old Payment Receipt",
        visualType: "env_black",
        image: null,
        description: "A yellowed payment receipt dated back to the year Marcus Cole was still a police officer.",
        inImageText: "Payee: Marcus Cole"
      },
      {
        id: "yellow",
        rose: "Yellow Rose",
        owner: "Julian Ashford",
        color: "#e0a938",
        waxLabel: "YELLOW",
        itemTitle: "Foundation Ledger Page",
        visualType: "env_yellow",
        image: null,
        description: "A single page from the Ashford Foundation accounts with three transfers circled in red ink.",
        inImageText: "Destination unknown. Handled by: Julian Ashford"
      },
      {
        id: "pink",
        rose: "Pink Rose",
        owner: "Sophie Fletcher",
        color: "#e07a9a",
        waxLabel: "PINK",
        itemTitle: "Twenty-Year-Old Case File",
        visualType: "env_pink",
        image: "assets/08_English_Props/02_Search/6B_02_Report.jpg",
        description: "A heavily redacted case file from twenty years ago, almost every line blacked out.",
        inImageText: "Responsible Party: ███ Fletcher"
      },
      {
        id: "blue",
        rose: "Blue Rose",
        owner: "Elena Ward",
        color: "#4a80d4",
        waxLabel: "BLUE",
        itemTitle: "Copyright Contract",
        visualType: "env_blue",
        image: null,
        description: "A formal music publishing and copyright assignment contract for “The Winter Rose.”",
        inImageText: "Composer credited: Arthur Ashford"
      }
    ],

    caseBrief: {
      title: "The Case",
      image: "assets/07_Story/Opening/N02_Six_Masks.jpg",
      text: "Arthur Ashford—known as “The Gardener,” 61—is the master of Rose Manor. Twenty years ago, he rose to fame with a white rose cultivar named “Colorless.” Tonight is its twentieth anniversary banquet. At 11:40 PM (23:40), Yellow Rose and the Housekeeper discovered him dead inside the Glass Greenhouse."
    },

    sceneAndBody: {
      title: "Scene & Body",
      images: [
        { src: "assets/03_Scenes/S05_Glass_Greenhouse.jpg", caption: "The Glass Greenhouse on the night of the storm" },
        { src: "assets/07_Story/Opening/N07_Discovery.jpg", caption: "The Gardener found face-down on the wet gravel floor" },
        { src: "assets/02_Evidence/04_P1_Card.jpg", caption: "Pocket note signed “White”" }
      ],
      text: "The Gardener lies face-down on the gravel floor wearing his bronze mask, with long garden shears plunged into his back. His lips are purplish, his collar is stained with wine, his bronze mask is dented, his right shoulder is bruised, and his right palm bears a puncture mark. Estimated time of death: 22:30 to 23:20.",
      pocketNote: "“10:40 PM, Greenhouse. Let's do therapy early tonight—sit and wait for me. — White”"
    },

    greenhouseCctv: {
      title: "Greenhouse Entrance CCTV",
      image: "assets/06_CCTV/Public/P3_Greenhouse.jpg",
      note: "The Greenhouse has only one door and was cleared at 22:00. Aside from these five frames, no one entered or exited before the body was discovered. All clocks and devices across the estate are synchronized.",
      frames: [
        { time: "22:36", label: "The Gardener enters, clutching his right shoulder", actor: "gardener" },
        { time: "22:41", label: "White Mask enters", actor: "white" },
        { time: "22:53", label: "White Mask exits", actor: "white" },
        { time: "23:14", label: "Pink Mask enters", actor: "pink" },
        { time: "23:17", label: "Pink Mask exits", actor: "pink" }
      ]
    },

    manorMaps: {
      title: "Manor Floor Plan",
      travelNote: "Main House to Greenhouse: 3-minute walk · Tool Shed to Greenhouse: 5-minute walk.",
      highlights: [
        "1F: Grand Hall, Mask Gallery, Study, Lounge, Smoking Room, Cloakroom, Music Room",
        "2F & Roof: Master Bedroom, 2F Balcony, Rooftop Platform",
        "Outdoors: Covered Terrace, Garden Path, Glass Greenhouse, Tool Shed",
        "Cloakroom: Interior corridor door + exterior side door leading to the Terrace",
        "Music Room: Corridor glass doors + French doors leading to the Terrace"
      ],
      plates: [
        { title: "Estate Grounds", src: "assets/04_Maps/Public/M01_Estate_Grounds.jpg" },
        { title: "1F Main House", src: "assets/04_Maps/Public/M02_Ground_Floor.jpg" },
        { title: "2F & Rooftop", src: "assets/04_Maps/Public/M03_Upper_Floor_and_Roof.jpg" }
      ]
    },

    schedule: {
      title: "Tonight's Schedule",
      rows: [
        { time: "19:00", event: "Guests arrive and collect their masks" },
        { time: "20:00", event: "Anniversary banquet" },
        { time: "20:40–21:06", event: "Blue Rose performs “The Winter Rose”" },
        { time: "21:10", event: "The Gardener's toast & announcement" },
        { time: "21:30", event: "White Rose administers the Gardener's routine injection" },
        { time: "22:00", event: "Free time across the estate" },
        { time: "22:30", event: "Housekeeper turns down the Master Bedroom" },
        { time: "24:00", event: "The Pruning Ceremony (midnight)" }
      ]
    },

    houseRules: {
      title: "Rules of Rose Night",
      text: "Tonight, only masks are recognized—never names. The color of the rose on your brow is your identity. Every guest wears the exact same hooded black cloak and identical black gloves."
    }
  },

  // ================= 7 CHARACTER CARDS (ALL PUBLIC) =================
  characters: [
    {
      id: "red",
      codename: "Red Rose",
      name: "Celeste Vance",
      color: "#d93848",
      stats: "Female · 41 · 168 cm · Actress",
      relation: "Rose to fame overnight twenty years ago; the Gardener financed her debut film. Ex-wife of Black Rose.",
      statement: "“I was drinking in the lounge and didn't go anywhere. Just past 10:30, I saw White Rose walk into the Cloakroom in a real hurry.”",
      photo: "assets/01_Characters/01_Red_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M01_Red_Rose.png",
      fingerprintId: "fp_red",
      noEarringsNote: "No earrings worn"
    },
    {
      id: "white",
      codename: "White Rose",
      name: "Dr. Simon Hale",
      color: "#e6e1d6",
      stats: "Male · 48 · 186 cm · Cardiologist",
      relation: "The Gardener's personal physician for over twenty years; attends every year. Recently treating Blue Rose for wrist strain.",
      statement: "“I felt unwell and lay down in the Cloakroom until eleven. I never went to the Greenhouse, and I didn't write that note. The CCTV... I can't explain it.”",
      photo: "assets/01_Characters/02_White_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M02_White_Rose.png",
      fingerprintId: "fp_white"
    },
    {
      id: "black",
      codename: "Black Rose",
      name: "Marcus Cole",
      color: "#8c96a6",
      stats: "Male · 52 · 181 cm · Security Firm Owner, Ex-Police",
      relation: "Installed all CCTV cameras and access locks in the manor. Ex-husband of Red Rose—still steps in to drink toasts for her.",
      statement: "“Patrolling the Grand Hall. Didn't run into anyone. Nothing else to say.”",
      photo: "assets/01_Characters/03_Black_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M03_Black_Rose.png",
      fingerprintId: "fp_black"
    },
    {
      id: "yellow",
      codename: "Yellow Rose",
      name: "Julian Ashford",
      color: "#e0a938",
      stats: "Male · 33 · 178 cm · Foundation Vice Chair",
      relation: "The Gardener's nephew and legal heir. Very attentive toward Pink Rose. A smudge of pale greyish powder clings to his cuff.",
      statement: "“I was making calls in the smoking room. Signal was terrible—not a single call went through. My uncle treated me like a son; why would I hurt him?”",
      photo: "assets/01_Characters/04_Yellow_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M04_Yellow_Rose.png",
      fingerprintId: "fp_yellow"
    },
    {
      id: "blue",
      codename: "Blue Rose",
      name: "Elena Ward",
      color: "#4a80d4",
      stats: "Female · 34 · 166 cm · Concert Pianist",
      relation: "First time attending Rose Night. Moved into the manor three months ago and composed “The Winter Rose” for tonight. Always wears headphones listening to piano recordings.",
      statement: "“From 10:30 until nearly 11:00, I played ‘The Winter Rose’ straight through in the Music Room. When I'm playing, I can't hear anything else.”",
      photo: "assets/01_Characters/05_Blue_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M05_Blue_Rose.png",
      fingerprintId: "fp_blue",
      noEarringsNote: "No earrings worn"
    },
    {
      id: "pink",
      codename: "Pink Rose",
      name: "Sophie Fletcher",
      color: "#e07a9a",
      stats: "Female · 28 · 163 cm · Gardener's Assistant",
      relation: "Joined a year ago to manage the Gardener's schedule. Her left hand is wrapped in a handkerchief—claims she pricked it on a rose thorn.",
      statement: "“Past eleven, I went to the Greenhouse to remind Mr. Ashford, and he was already lying there. I panicked and ran out.”",
      photo: "assets/01_Characters/06_Pink_Rose.jpg",
      maskIcon: "assets/05_Masks/Public/M06_Pink_Rose.png",
      fingerprintId: "fp_pink",
      noEarringsNote: "No earrings worn"
    },
    {
      id: "housekeeper",
      codename: "Housekeeper",
      name: "Martha Hayes",
      color: "#cfa156",
      stats: "Female · 58 · 158 cm · Head Housekeeper",
      relation: "Has worked at Rose Manor for twenty-two years. Does not wear a mask.",
      statement: "“At 10:45 I brought tea to the Music Room. The lights were dim inside. Through the glass door, Miss Blue Rose sat with her back to me, her blue mask reflected in the piano lid. I knocked, but she didn't answer.”",
      photo: "assets/01_Characters/07_Housekeeper.jpg",
      maskIcon: null,
      fingerprintId: "fp_housekeeper",
      isStaff: true
    }
  ],

  // ================= 4 INVESTIGATION STAGES =================
  stages: [
    {
      id: 1,
      code: "STAGE 1",
      title: "The Body in the Greenhouse",
      points: 3,
      gardenerNote: "“Look at me first. Everyone leaves a trace in the garden.”",
      discussionPrompt: "There are so many wounds on the body—which one actually killed him?",
      luggageIntro: null
    },
    {
      id: 2,
      code: "STAGE 2",
      title: "Thorns of the Six Roses",
      points: 4,
      gardenerNote: "“Now look where they have been. Places remember what people say.”",
      discussionPrompt: "Several people struck tonight. Was the figure who entered the greenhouse in the White Mask really White Rose?",
      luggageIntro: null
    },
    {
      id: 3,
      code: "STAGE 3",
      title: "Who Is Lying",
      points: 5,
      gardenerNote: "“The garden does not lie—people do. Put two statements side by side and listen.”",
      discussionPrompt: "Whose alibi doesn't hold up? Whose luggage is most worth searching?",
      luggageIntro: "Everyone has agreed to open their personal belongings. Searching each person costs 1 point. Who do you want to search first?"
    },
    {
      id: 4,
      code: "STAGE 4",
      title: "The Final Thorn",
      points: 4,
      gardenerNote: "“Dawn is almost here. If you already have a name in mind, prove it.”",
      discussionPrompt: "What piece of evidence are you still missing? Check somewhere new, or go back for something you passed over?",
      luggageIntro: null
    }
  ],

  // ================= ALL 30 INVESTIGATION POINTS =================
  // ironclad: true marks the 3 core proof cards (NEVER shown to players until post-game review)
  cards: [
    // ---------- STAGE 1 (6 cards) ----------
    {
      id: "s1_scarf",
      stage: 1,
      group: "scene",
      title: "The Silk Scarf",
      previewLook: "Tied with unusual neatness.",
      previewImage: "assets/02_Evidence/09_1B_Collar.jpg",
      image: "assets/02_Evidence/09_1B_Collar.jpg",
      diagram: "scale_scarf_05mm",
      revealedText: "Beneath the scarf, a thin ligature mark rings his neck—stamped with tight spiral grooves and flecks of copper dust. There is a needle puncture on the left side of his neck, and the top two buttons of his shirt are undone.",
      inImageCallouts: ["Scale bar: 0.5 mm spiral pitch"],
      ironclad: false
    },
    {
      id: "s1_shears",
      stage: 1,
      group: "scene",
      title: "Shears in His Back",
      previewLook: "Long garden shears, plunged deep.",
      previewImage: "assets/02_Evidence/03_P1_Shears.jpg",
      image: "assets/02_Evidence/03_P1_Shears.jpg",
      diagram: null,
      revealedText: "The wound barely bled at all. There is a smear of blood on the handle, but it does not belong to the Gardener.",
      inImageCallouts: [],
      ironclad: false
    },
    {
      id: "s1_bronze_mask",
      stage: 1,
      group: "scene",
      title: "The Bronze Mask",
      previewLook: "A dent across the forehead.",
      previewImage: "assets/02_Evidence/02_P1_Bronze_Mask.jpg",
      image: "assets/02_Evidence/02_P1_Bronze_Mask.jpg",
      diagram: "bronze_mask_strap",
      revealedText: "Traces of lead sit inside the dent, but it never pierced through—leaving only a shallow bruise on his forehead. A small round hole pierces the west glass pane of the greenhouse. The mask's strap is braided metal wire in a diamond-lattice pattern.",
      inImageCallouts: ["Strap weave: Diamond-lattice metal braid"],
      ironclad: false
    },
    {
      id: "s1_gloves",
      stage: 1,
      group: "scene",
      title: "New Gloves",
      previewLook: "Look as if worn for the very first time.",
      previewImage: null,
      image: null,
      diagram: "new_gloves_thorn",
      revealedText: "A single rose thorn is stitched inside the right palm, its tip coated in sap. A live ant is licking the sap and scurrying along completely unharmed.",
      inImageCallouts: ["Gift card: “May the blossoms flourish. — Blue”"],
      ironclad: false
    },
    {
      id: "s1_floor",
      stage: 1,
      group: "scene",
      title: "The Greenhouse Floor",
      previewLook: "Gravel soaked from end to end.",
      previewImage: "assets/02_Evidence/06_1A_Gravel.jpg",
      image: "assets/02_Evidence/06_1A_Gravel.jpg",
      diagram: "greenhouse_floor_map",
      revealedText: "Automatic misting sprinklers run every night at 23:00 for 5 minutes. The gravel directly beneath the body is bone dry. On the wet gravel beside him, a trail of small shoeprints walks up to the body and turns back.",
      inImageCallouts: ["Sprinklers: 23:00–23:05 · Dry silhouette under body · Small shoeprints"],
      ironclad: false
    },
    {
      id: "s1_left_hand",
      stage: 1,
      group: "scene",
      title: "Clenched Left Hand",
      previewLook: "Something is gripped inside.",
      previewImage: "assets/02_Evidence/08_1B_Tag.jpg",
      image: "assets/02_Evidence/08_1B_Tag.jpg",
      diagram: null,
      revealedText: "Clenched in his palm is a scorched metal nursery tag. The burn marks on it are very old.",
      inImageCallouts: ["Stamped tag: L-06"],
      ironclad: false
    },

    // ---------- STAGE 2 (8 cards) ----------
    {
      id: "s2_wine_glass",
      stage: 2,
      group: "estate",
      title: "Wine Glass in the Study",
      previewLook: "The glass is empty.",
      previewImage: "assets/02_Evidence/32_5A_Glass.jpg",
      image: "assets/02_Evidence/32_5A_Glass.jpg",
      diagram: "study_wine_note",
      revealedText: "The rim bears a red lipstick print alongside a faint lip mark. A potted plant by the window is half-withered, its soil smelling strongly of wine. A note is tucked beneath the tray.",
      inImageCallouts: ["Note: “10:15 PM, to the Gardener. — Red”"],
      ironclad: false
    },
    {
      id: "s2_botanical_atlas",
      stage: 2,
      group: "estate",
      title: "Botanical Atlas in the Study",
      previewLook: "Left half-open with a bookmark inside.",
      previewImage: null,
      image: null,
      diagram: "botanical_nightbell",
      revealedText: "The open page illustrates a plant called “Nightbell.” There is a red lipstick smudge on the corner of the page.",
      inImageCallouts: ["Atlas entry: “Nightbell — toxic sap, tasteless in wine. Takes 1 full hour to take effect: crimson rash first, then coma.”"],
      ironclad: false
    },
    {
      id: "s2_rooftop",
      stage: 2,
      group: "estate",
      title: "The Rooftop Platform",
      previewLook: "Clear line of sight straight to the greenhouse.",
      previewImage: "assets/02_Evidence/45_7A_Rifle.jpg",
      image: "assets/02_Evidence/45_7A_Rifle.jpg",
      diagram: "rooftop_ammo",
      revealedText: "A scoped rifle lies discarded beside the railing, with one spent live casing on the ground. The magazine holds 7 remaining rounds—every single one a blank. Beside it lies a large right-hand glove.",
      inImageCallouts: ["1 spent live casing · 7 blanks left in magazine · Large right glove"],
      ironclad: false
    },
    {
      id: "s2_balcony",
      stage: 2,
      group: "estate",
      title: "2F Balcony",
      previewLook: "A row of stone planters along the railing.",
      previewImage: "assets/02_Evidence/49_7B_Crowbar.jpg",
      image: "assets/02_Evidence/49_7B_Crowbar.jpg",
      diagram: "balcony_cufflink",
      revealedText: "Two stone planters are missing, directly above the garden path to the greenhouse. A crowbar rests in the corner, with a dropped cufflink beside it.",
      inImageCallouts: ["Engraved cufflink: “A” (Ashford)"],
      ironclad: false
    },
    {
      id: "s2_toolshed",
      stage: 2,
      group: "estate",
      title: "The Tool Shed",
      previewLook: "The door stands slightly ajar.",
      previewImage: "assets/02_Evidence/52_8A_Shards.jpg",
      image: "assets/02_Evidence/52_8A_Shards.jpg",
      diagram: "toolshed_blood_fp",
      revealedText: "The glass cabinet holding the garden shears has been smashed open. A bloody fingerprint marks a shard of glass, beside a torn scrap of black glove.",
      inImageCallouts: ["Alarm strip: Cabinet Alarm 22:47"],
      ironclad: false
    },
    {
      id: "s2_pillbox",
      stage: 2,
      group: "estate",
      title: "Master Bedroom Pillbox",
      previewLook: "A smart biometric pill dispenser.",
      previewImage: "assets/02_Evidence/37_6A_Dispenser.jpg",
      image: "assets/02_Evidence/37_6A_Dispenser.jpg",
      diagram: "pillbox_biometric",
      revealedText: "Every opening requires a fingerprint scan and saves it on the spot. It was opened twice tonight by the same fingerprint. The 23:30 dose has been swapped for red tablets—and not a single one is missing.",
      inImageCallouts: ["Display: Opened 22:43 / Opened 22:51"],
      ironclad: false
    },
    {
      id: "s2_white_mask",
      stage: 2,
      group: "estate",
      title: "White Mask in the Cloakroom",
      previewLook: "Hanging right back in its usual spot.",
      previewImage: "assets/02_Evidence/19_3A_White_Mask.jpg",
      image: "assets/02_Evidence/19_3A_White_Mask.jpg",
      diagram: "white_mask_earring",
      revealedText: "The strap is buckled at the second hole, even though the last hole is visibly the most worn. An earring is snagged inside the lining. The side door to the Terrace is unlocked, with several grains of white gravel on the threshold.",
      inImageCallouts: ["Strap: 2nd hole (last hole most worn) · Snagged earring · Unlocked terrace door"],
      ironclad: false
    },
    {
      id: "s2_access_log",
      stage: 2,
      group: "estate",
      title: "Access Control Log",
      previewLook: "A long list of timestamps.",
      previewImage: "assets/06_CCTV/Archives/F2_Music_Room_Hall.jpg",
      image: "assets/06_CCTV/Archives/F2_Music_Room_Hall.jpg",
      diagram: "access_log_table",
      revealedText: "Access sensors read only the RFID chip inside each mask. Doors and French windows opening onto the Terrace have no sensors. Clipped behind the log is a corridor still of the Housekeeper standing outside the Music Room with tea.",
      inImageCallouts: ["Corridor still timestamp: 22:45"],
      ironclad: false
    },

    // ---------- STAGE 3 (10 cards: 7 Luggage + 3 Other) ----------
    {
      id: "s3_bag_red",
      stage: 3,
      group: "luggage",
      ownerId: "red",
      title: "Red Rose's Vanity Case",
      previewLook: "Heavy, and locked.",
      previewImage: null,
      image: null,
      diagram: "luggage_red",
      revealedText: "Hidden in a false bottom is an empty glass vial with its label torn down to one corner, resting on top of an old letter.",
      inImageCallouts: ["Torn label: “Nightb...”", "Letter: “I still have the tape. You owe me more than a single film. — The Gardener”"],
      ironclad: false
    },
    {
      id: "s3_bag_white",
      stage: 3,
      group: "luggage",
      ownerId: "white",
      title: "White Rose's Medical Case",
      previewLook: "Packed with surgical precision.",
      previewImage: null,
      image: null,
      diagram: "luggage_white",
      revealedText: "Two ampoules are completely empty. At the bottom lies a Rose Manor security manual with one page dog-eared and a single sentence underlined.",
      inImageCallouts: [
        "Ampoules: “Sedative. Alone: slowed reflexes. Combined with red tablets: respiratory arrest.”",
        "Underlined line: “Access sensors log every mask's movements.”"
      ],
      ironclad: false
    },
    {
      id: "s3_bag_black",
      stage: 3,
      group: "luggage",
      ownerId: "black",
      title: "Black Rose's Hard Case",
      previewLook: "Longer than an ordinary suitcase.",
      previewImage: null,
      image: null,
      diagram: "luggage_black",
      revealedText: "The foam insert is cut in the shape of a long rifle—now empty. Eight live rounds are missing from the ammo box. Tucked inside the lid is a photograph of Red Rose.",
      inImageCallouts: ["Rifle-shaped cutout · 8 live rounds missing · Photo of Celeste Vance"],
      ironclad: false
    },
    {
      id: "s3_bag_yellow",
      stage: 3,
      group: "luggage",
      ownerId: "yellow",
      title: "Yellow Rose's Duffel Bag",
      previewLook: "The zipper isn't fully closed.",
      previewImage: null,
      image: null,
      diagram: "luggage_yellow",
      revealedText: "Inside are three overdue debt notices and a draft will. Stuffed at the bottom is a scuffed pair of gloves coated in pale greyish stone dust.",
      inImageCallouts: ["Draft will: “Heir: Julian Ashford” (crossed out)"],
      ironclad: false
    },
    {
      id: "s3_bag_blue",
      stage: 3,
      group: "luggage",
      ownerId: "blue",
      title: "Blue Rose's Sheet-Music Bag",
      previewLook: "Stuffed full of sheet music.",
      previewImage: null,
      image: null,
      diagram: "luggage_blue",
      // IMPORTANT: Earring is visually shown inside the sewing kit diagram ONLY, intentionally NOT mentioned in text!
      revealedText: "Tucked between the scores are a small sewing kit and a portable music player loaded with hundreds of practice piano tracks.",
      inImageCallouts: ["Player screen: Last Played — “The Winter Rose” · 26:00 · Recorded Today 20:40"],
      ironclad: true
    },
    {
      id: "s3_bag_pink",
      stage: 3,
      group: "luggage",
      ownerId: "pink",
      title: "Pink Rose's Canvas Tote",
      previewLook: "Bulging at the seams.",
      previewImage: "assets/02_Evidence/56_F6_Photo.jpg",
      image: "assets/02_Evidence/56_F6_Photo.jpg",
      diagram: "luggage_pink",
      revealedText: "An interview notebook with an old photograph slipped between the pages. In the photo, a mother holds the hand of a child in a wide-brimmed hat outside the greenhouse.",
      inImageCallouts: [
        "Notebook: “My father Thomas Fletcher was NOT the arsonist. Clara Linwood had a child, taken in by relatives under a new surname. Where?”",
        "Photo reverse: “14th birthday — L-06 bloomed. Spring, twenty years ago.”"
      ],
      ironclad: false
    },
    {
      id: "s3_bag_housekeeper",
      stage: 3,
      group: "luggage",
      ownerId: "housekeeper",
      title: "Housekeeper's Apron Pocket",
      previewLook: "The corner of a folded paper peeks out.",
      previewImage: "assets/02_Evidence/14_2A_Program.jpg",
      image: "assets/02_Evidence/14_2A_Program.jpg",
      diagram: "luggage_housekeeper",
      revealedText: "Inside are the estate's master key and a folded concert program. Beside the second movement of “The Winter Rose,” a line is penciled in the margin.",
      inImageCallouts: ["Pencil note: “8:54 PM — paused half a beat, missed one note. What's wrong with Miss Ward today?”"],
      ironclad: false
    },
    {
      id: "s3_garden_path",
      stage: 3,
      group: "other",
      title: "Garden Path CCTV Still",
      previewLook: "Very dim lighting.",
      previewImage: "assets/06_CCTV/Archives/F4_Garden_Path.jpg",
      image: "assets/06_CCTV/Archives/F4_Garden_Path.jpg",
      diagram: "garden_path_height",
      revealedText: "A figure wearing the White Mask walks back from the direction of the greenhouse, passing beside a stone lantern.",
      inImageCallouts: ["22:56 · Stone lantern height: 150 cm"],
      ironclad: false
    },
    {
      id: "s3_mask_gallery",
      stage: 3,
      group: "other",
      title: "The Mask Gallery",
      previewLook: "A row of numbered display stands.",
      previewImage: "assets/02_Evidence/25_4A_Display.jpg",
      image: "assets/02_Evidence/25_4A_Display.jpg",
      diagram: "mask_gallery_plaque",
      revealedText: "Spare mannequin stand #8 is missing from its numbered spot, along with a spare black cloak.",
      inImageCallouts: ["Wall plaque: “Masks contain embedded chips; access sensors identify wearers by chip.”"],
      ironclad: false
    },
    {
      id: "s3_audio_tape",
      stage: 3,
      group: "other",
      title: "Study Audio Recorder Tape",
      previewLook: "Automatically printed by the machine.",
      previewImage: "assets/02_Evidence/35_5B_Recorder.jpg",
      image: "assets/02_Evidence/35_5B_Recorder.jpg",
      diagram: "study_audio_waveform",
      // IMPORTANT: The 22:46 piano break is visually drawn in the waveform ONLY, intentionally NOT mentioned in text!
      revealedText: "The voice-activated recorder printed every sound as a continuous waveform from 22:30 to 22:55, with spoken words transcribed alongside.",
      inImageCallouts: [
        "22:32 onward: Distant piano music",
        "22:43 Woman's voice: “You financed my first film... where on earth did you hide that tape?”",
        "22:48 Woman's voice: “What was that sound?”"
      ],
      ironclad: false
    },

    // ---------- STAGE 4 (6 cards) ----------
    {
      id: "s4_terrace_chest",
      stage: 4,
      group: "final",
      title: "Terrace Storage Chest",
      previewLook: "Used to store garden cushions.",
      previewImage: "assets/02_Evidence/28_4B_Chest.jpg",
      image: "assets/02_Evidence/29_4B_Stand.jpg",
      diagram: "terrace_mannequin_8",
      revealedText: "Stuffed inside is a display mannequin draped in a black cloak, both arms extended straight out in front of it.",
      inImageCallouts: ["Base stamp: #8 · Posture: Arms extended forward"],
      ironclad: true
    },
    {
      id: "s4_speaker",
      stage: 4,
      group: "final",
      title: "Music Room Speaker",
      previewLook: "Used to amplify performances.",
      previewImage: null,
      image: null,
      diagram: "music_room_speaker",
      revealedText: "The speaker is still switched on, with the volume turned up high. An audio cable is plugged into its input, the other end dangling empty beside the piano bench.",
      inImageCallouts: ["Power LED: ON · Loose 3.5 mm jack by piano bench"],
      ironclad: false
    },
    {
      id: "s4_old_piano",
      stage: 4,
      group: "final",
      title: "Old Piano in the Corner",
      previewLook: "Nobody has played it in a long time.",
      previewImage: "assets/02_Evidence/15_2A_Upright.jpg",
      image: "assets/02_Evidence/16_2A_Bass_String.jpg",
      diagram: "scale_piano_05mm",
      revealedText: "One bass string hangs slightly slack, as if hastily reinstalled. It is wound with fine copper wire, with several grey wool fibers caught in the coils—identical to the Gardener's scarf.",
      inImageCallouts: ["Scale bar: 0.5 mm copper-coil pitch"],
      ironclad: true
    },
    {
      id: "s4_journal",
      stage: 4,
      group: "final",
      title: "The Gardener's Journal",
      previewLook: "Lying open on the study desk.",
      previewImage: "assets/02_Evidence/33_5A_Journal.jpg",
      image: "assets/02_Evidence/33_5A_Journal.jpg",
      diagram: "gardener_journal_entry",
      revealedText: "Today's entry is titled simply “Pruning.”",
      inImageCallouts: [
        "Red: in the glass. Black: magazine swapped. Yellow: keep him away from my car. Blue: gifted me new gloves. Pink: digging into that fire. White: thornless. The only stem that needs no pruning."
      ],
      ironclad: false
    },
    {
      id: "s4_copper_wire",
      stage: 4,
      group: "final",
      title: "Copper Wire on the Trellis",
      previewLook: "Wire used to train climbing roses.",
      previewImage: "assets/02_Evidence/54_8B_Wire.jpg",
      image: "assets/02_Evidence/54_8B_Wire.jpg",
      diagram: "scale_wire_2mm",
      revealedText: "The wire is wrapped in spiral-wound copper, freshly snipped at the end. Pinned beside it is the Housekeeper's work slip.",
      inImageCallouts: ["Work slip: “Used yesterday to tie rose canes.”", "Scale bar: 2.0 mm spiral pitch"],
      ironclad: false
    },
    {
      id: "s4_safe",
      stage: 4,
      group: "final",
      title: "The Combination Safe",
      previewLook: "The door is cracked slightly open.",
      previewImage: "assets/02_Evidence/36_5B_Safe.jpg",
      image: "assets/02_Evidence/36_5B_Safe.jpg",
      diagram: "safe_fire_archive",
      revealedText: "Inside lies the twenty-year-old fire archive. That night, rose breeder Clara Linwood died inside the greenhouse. Three months later, the Gardener won top honors with “Colorless.”",
      inImageCallouts: [
        "Death Certificate: Dr. Simon Hale · Case Closure: Marcus Cole · Eyewitness: Celeste Vance · Responsible Party: Electrician Thomas Fletcher"
      ],
      ironclad: false
    }
  ],

  // ================= ACCUSATION, 3 QUESTIONS, 4 ENDINGS & TRUTH =================
  accusation: {
    gardenerNote: "“Now make your own decision. Do not look at the person beside you.”",
    speechPrompt: "Each detective takes one minute to present their theory.",
    countdownPrompt: "Ready? On “ONE,” everyone points at the killer you believe did it.",
    votePrompt: "How many votes did each mask receive?",
    tieMessage: "It's a tie. Discuss once more and vote again."
  },

  questions: [
    {
      id: "q_wound",
      prompt: "1. Which wound was fatal?",
      options: [
        "The poisoned wine",
        "The needle puncture on the neck",
        "The gunshot to the forehead",
        "The bruised right shoulder",
        "The thorn prick on the right palm",
        "The ligature mark on the neck",
        "The garden shears in the back"
      ],
      correctIndex: 5
    },
    {
      id: "q_weapon",
      prompt: "2. What was the murder weapon?",
      options: [
        "Long garden shears",
        "Scoped rifle",
        "Trellis copper wire",
        "The mask's braided strap",
        "A piano bass string"
      ],
      correctIndex: 4
    },
    {
      id: "q_musicroom",
      prompt: "3. What actually happened in the Music Room during the murder?",
      options: [
        "Blue Rose played the entire piece live",
        "Someone else played the piano for Blue Rose",
        "The speaker played a recording while a mannequin sat at the bench",
        "There was no sound in the Music Room at all"
      ],
      correctIndex: 2
    }
  ],

  endings: {
    ironclad: {
      id: "ironclad",
      badge: "ENDING I · IRONCLAD CASE",
      title: "Ironclad Case",
      image: "assets/07_Story/Endings_Spoilers/E02_Daybreak.jpg",
      paragraphs: [
        "You lay the evidence before Blue Rose, piece by piece.",
        "She stares at it for a long moment, then reaches out and presses a single piano key. “I thought the mask would give me away first. I never expected it to be the note I missed myself.”",
        "Dawn breaks over the mountain. This time, no one puts a mask back on."
      ],
      allowEnvelopeChoice: true
    },
    master: {
      id: "master",
      badge: "ENDING II · MASTER DETECTIVE",
      title: "Master Detective",
      image: "assets/07_Story/Endings_Spoilers/E02_Daybreak.jpg",
      paragraphs: [
        "“It was me,” Blue Rose says.",
        "Before the police escort her away, she looks back at your group once. “You found the right person. Though there is still one thing you haven't quite pieced together, isn't there?”"
      ],
      allowEnvelopeChoice: true
    },
    short: {
      id: "short",
      badge: "ENDING III · ONE THORN SHORT",
      title: "One Thorn Short",
      image: "assets/07_Story/Endings_Spoilers/E01_Empty_Bench.jpg",
      paragraphs: [
        "“A fascinating story,” Blue Rose says, closing the piano lid. “And your proof?”",
        "No one answers. When dawn clears the mountain road, she boards the first car out and leaves Rose Manor behind."
      ],
      allowEnvelopeChoice: false
    },
    fooled: {
      id: "fooled",
      badge: "ENDING IV · OUTSMARTED BY THE ROSE",
      title: "The Rose Outsmarted You",
      image: "assets/07_Story/Endings_Spoilers/E01_Empty_Bench.jpg",
      paragraphs: [
        "The patrol car drives away with {suspect} in the back.",
        "One month later, a vinyl record arrives at your door: “The Winter Rose.” In the second movement, a single note is played wrong. Written across the sleeve: Thank you for your patience."
      ],
      allowEnvelopeChoice: false
    }
  },

  truth: {
    heroImage: "assets/07_Story/Truth_Spoilers/T06_Colorless.jpg",
    thatNight: [
      { time: "20:40", text: "Blue Rose performs “The Winter Rose” and records the entire piece on her portable music player. At minute 14 (20:54), she misses a single note." },
      { time: "22:32", text: "She plugs the player into the Music Room speaker to replay the recording, places her Blue Mask onto mannequin stand #8, and slips out onto the Terrace." },
      { time: "22:33", text: "White Rose wants to sneak upstairs to swap the pills. Knowing his mask logs his location, he takes it off and leaves it in the Cloakroom." },
      { time: "22:36", text: "Blue Rose slips into the Cloakroom through the Terrace side door and puts on the White Mask." },
      { time: "22:41", text: "The Greenhouse door opens for “White Rose.” Following the forged note, the Gardener sits facing away from the door and unbuttons his collar." },
      { time: "22:46", text: "She strangles him from behind with the piano bass string. At that exact moment, the missed note plays again through the Music Room speaker." },
      { time: "22:57", text: "She hangs the White Mask back in the Cloakroom—unknowingly snagging one silver earring in its lining. She hides the mannequin, reinstalls the string, and packs away the player." }
    ],
    sixThorns: [
      { rose: "Red Rose · Celeste Vance", color: "#d93848", act: "Served Nightbell-poisoned wine", whyFailed: "The poison takes an hour to act—he never lived that long." },
      { rose: "White Rose · Dr. Simon Hale", color: "#e6e1d6", act: "Injected sedative and swapped bedtime pills", whyFailed: "He never lived to take the second half of the dose." },
      { rose: "Black Rose · Marcus Cole", color: "#8c96a6", act: "Fired a rifle shot from the rooftop", whyFailed: "The bronze mask stopped the bullet." },
      { rose: "Yellow Rose · Julian Ashford", color: "#e0a938", act: "Pushed two stone planters off the 2F balcony", whyFailed: "The first only grazed his shoulder; the second aimed at the wrong person." },
      { rose: "Pink Rose · Sophie Fletcher", color: "#e07a9a", act: "Plunged garden shears into his back", whyFailed: "He was already dead." },
      { rose: "Blue Rose · Elena Ward", color: "#4a80d4", act: "Gifted a thorn-stitched glove as a decoy", whyFailed: "Succeeded—her true murder weapon was the piano bass string." }
    ],
    fatalWoundSummary:
      "The poison hadn't taken effect, the sedative lacked its partner pill, the bullet stopped at the mask, the planter only bruised his shoulder, the glove thorn wasn't poisoned, and the shears struck a corpse. Only one wound remained: the unclaimed ligature mark beneath his silk scarf. His purplish lips were from asphyxiation, not poison.",
    envelopesTruth: [
      { rose: "Red", color: "#d93848", truth: "She told police the greenhouse door had been open. In truth, it was locked from the outside that night." },
      { rose: "White", color: "#e6e1d6", truth: "He wrote “accidental” on the death certificate—knowing full well it was no accident." },
      { rose: "Black", color: "#8c96a6", truth: "The Gardener paid him. The very next day, the fire investigation was closed." },
      { rose: "Yellow", color: "#e0a938", truth: "At thirteen, he saw his uncle standing outside the burning greenhouse holding the key. He never dared speak." },
      { rose: "Pink", color: "#e07a9a", truth: "Thomas Fletcher took the fall for the Gardener and died of illness in prison. Pink Rose is his daughter." },
      { rose: "Blue", color: "#4a80d4", truth: "The Gardener stole credit for “The Winter Rose” just as he stole “Colorless.” Only at the very end did he realize whose daughter she was." }
    ],
    confessionImage: "assets/07_Story/Truth_Spoilers/T05_Confession.jpg",
    confession: [
      "“Twenty years ago, my mother bred ‘Colorless.’ The Gardener locked the greenhouse door from the outside.",
      "“When my mother taught me piano, she always paused half a beat in the same place. I wrote that pause into ‘The Winter Rose’ and practiced it endlessly—never missing a note. Only that night, with him sitting in the front row, my hand froze.",
      "“He thought the doctor was standing behind him. He said: ‘Of all these roses, you are the only one without thorns.’",
      "“I placed my mother's nursery tag into his hand. He felt the stamped number and tried to turn around.",
      "“I didn't let him turn around.”"
    ]
  },

  envelopeChoice: {
    prompt: "The six sealed envelopes are still in your hands. What will you do with them?",
    options: [
      {
        id: "police",
        title: "Hand All Six Envelopes to the Police",
        image: "assets/07_Story/Truth_Spoilers/T06_Colorless.jpg",
        outcome: "The forged certificate, the bought closure, and the false testimony finally carry real names. Thomas Fletcher's case is reopened. And the white rose is restored to its true name: “Clara.”"
      },
      {
        id: "killer_only",
        title: "Turn In Only the Killer",
        image: "assets/05_Masks/Ending_Spoilers/M08_Gray_Rosebud.png",
        outcome: "The remaining five guests quietly put their masks back on. As you leave, you spot a new mask resting on the hall table—grey, with a rosebud on its brow that has not yet bloomed."
      }
    ]
  },

  review: {
    title: "What You Missed",
    earringCallout: "Did you notice? A silver flower earring was snagged inside the Cloakroom White Mask. Its exact twin was hidden inside Blue Rose's sewing kit."
  }
};
