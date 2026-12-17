/* ==========================================================================
   SHOKTI — CONTENT DATA
   Campaigns, organisers, updates and success stories.
   raised / supporters / recentSupporters are updated manually by the owner.
   Images are free-to-use Pexels photos served from their CDN (see CREDITS.md).
   ========================================================================== */

const px = (id, w) =>
  "https://images.pexels.com/photos/" + id + "/pexels-photo-" + id +
  ".jpeg?auto=compress&cs=tinysrgb&w=" + (w || 1000);

window.CATEGORIES = [
  { id: "medical",   name: "Medical",       icon: "heart-pulse",    blurb: "Treatment, surgery, dialysis" },
  { id: "education", name: "Education",     icon: "graduation-cap", blurb: "Fees, books, classrooms" },
  { id: "emergency", name: "Emergency",     icon: "siren",          blurb: "Flood, fire, cyclone relief" },
  { id: "community", name: "Community",     icon: "users-round",    blurb: "Water, food, safe spaces" },
  { id: "animals",   name: "Animals",       icon: "paw-print",      blurb: "Rescue, shelter, vet care" },
  { id: "business",  name: "Small business", icon: "store",         blurb: "Shop and workshop recovery" }
];

window.CAMPAIGNS = [
  {
    id: "rafi-leukaemia",
    title: "Help Rafi beat leukaemia",
    category: "medical",
    location: "Chattogram",
    cover: px(30789962, 1000),
    gallery: [px(30789962, 1400), px(5998457, 1200), px(4345667, 1200)],
    organiser: {
      name: "Farhana Akter",
      avatar: "https://i.pravatar.cc/120?img=47",
      relation: "Rafi's mother",
      verified: true
    },
    beneficiary: "Rafiul Islam, 9",
    goal: 1200000,
    raised: 843500,
    supporters: 1264,
    endsAt: "2026-12-19T23:59:59+06:00",
    startedAt: "2026-10-19T10:00:00+06:00",
    summary: "Nine-year-old Rafi needs 18 months of chemotherapy. His mother has already sold her gold and their only cow.",
    story: [
      "Rafi is nine. He loves cricket, drawing rickshaws with big wheels, and beating his older sister at carrom. In August he started coming home from school with bruises that would not fade. Two weeks later, at Chattogram Medical College, a bone marrow test confirmed acute lymphoblastic leukaemia.",
      "His mother, Farhana, is a tailor. His father drives a CNG three-wheeler and has been working double shifts since the diagnosis. They have sold Farhana's wedding gold and the family cow. That money covered the first two cycles. Rafi needs 18 months of treatment, including a phase of monthly hospital stays and daily medicine at home.",
      "Rafi is responding well. On 6 November his consultant said the blast count had dropped sharply — the kind of news the family had been praying for. He still needs four more intensive cycles, followed by maintenance treatment until early 2028. The hospital estimates ৳12,00,000 in total costs, including travel from Sitakunda for every appointment.",
      "Farhana keeps a notebook of every taka spent. She has promised to post the hospital receipts in the updates tab each month. “I cannot give him everything,” she told our verification team, “but I can make sure people know exactly where their money went.”"
    ],
    budget: [
      { item: "Chemotherapy and hospital cycles", amount: 680000 },
      { item: "Consultant, tests and pathology", amount: 190000 },
      { item: "Medicine and supportive care at home", amount: 95000 },
      { item: "Travel from Sitakunda to CMCH", amount: 85000 },
      { item: "Nutrition and clean drinking water", amount: 70000 },
      { item: "Emergency contingency", amount: 80000 }
    ],
    updates: [
      {
        date: "12 Nov 2026",
        text: "Cycle three started this morning. Rafi's blast count is down again and the doctors have reduced one of the medicines. He asked the nurse to draw a cricket bat on his IV stand.",
        image: px(5998457, 900)
      },
      {
        date: "28 Oct 2026",
        text: "We paid ৳1,42,000 to the hospital for the second cycle. Two receipts are attached to this update. Rafi came home for three days and ate his grandmother's khichuri.",
        image: ""
      },
      {
        date: "19 Oct 2026",
        text: "Campaign verified. We checked Rafi's admission papers, bone marrow report and the consultant's treatment plan at Chattogram Medical College.",
        image: px(30789962, 900)
      }
    ],
    documentsNote: "Hospital admission record, bone marrow report and consultant treatment plan verified on 8 November 2026.",
    recentSupporters: [
      { name: "Tanvir H.", amount: 1000, time: "12 min ago" },
      { name: "Anonymous", amount: 5000, time: "34 min ago" },
      { name: "Nusrat J.", amount: 500, time: "1 hr ago" },
      { name: "Sadia I.", amount: 200, time: "2 hr ago" }
    ],
    featured: true,
    urgent: true
  },
  {
    id: "amena-dialysis",
    title: "Dialysis three times a week for Amena",
    category: "medical",
    location: "Dhaka",
    cover: px(6129152, 1000),
    gallery: [px(6129152, 1400), px(6753453, 1200), px(8088861, 1200)],
    organiser: {
      name: "Imran Hossain",
      avatar: "https://i.pravatar.cc/120?img=12",
      relation: "Amena's son",
      verified: true
    },
    beneficiary: "Amena Begum, 58",
    goal: 600000,
    raised: 372000,
    supporters: 692,
    endsAt: "2026-11-28T23:59:59+06:00",
    startedAt: "2026-10-29T09:00:00+06:00",
    summary: "A former school cook needs a fistula operation, weekly dialysis and medicine for six months.",
    story: [
      "Amena Begum cooked lunch for 400 children at a government primary school in Mirpur for 22 years. In June, her hands and feet began to swell. Her son Imran took her to Dhaka Medical College, where tests showed both kidneys had failed. She has been on dialysis since July.",
      "Each session costs ৳2,300, and she needs three every week. The family has spent their savings and borrowed ৳1,80,000 from a local samity. Imran drives a ride-sharing motorbike at night; his sister, who is still in college, has taken a part-time job at a coaching centre.",
      "The hospital has scheduled a fistula operation for early December, which will make dialysis safer and cheaper. After that, Amena needs six months of sessions and medicine before she can be assessed for a transplant. The family is asking for help with the next six months, not the rest of her life.",
      "Amena still wakes at 5am to make tea for the family. When our team visited, she showed us a photo of the school kitchen and asked us to tell supporters that she is not giving up. “Tell them I still want to cook,” she said."
    ],
    budget: [
      { item: "Dialysis — 72 sessions", amount: 420000 },
      { item: "Fistula operation and hospital stay", amount: 72000 },
      { item: "Medicine and injections", amount: 48000 },
      { item: "Transport to hospital", amount: 30000 },
      { item: "Tests and doctor visits", amount: 30000 }
    ],
    updates: [
      {
        date: "11 Nov 2026",
        text: "Amena completed two sessions this week without missing one. The fistula operation is confirmed for 4 December. We paid ৳23,000 for this month's medicine.",
        image: px(8088861, 900)
      },
      {
        date: "29 Oct 2026",
        text: "Verified with Dhaka Medical College. We checked her kidney function report, dialysis card and the consultant's letter.",
        image: ""
      }
    ],
    documentsNote: "Dialysis card, kidney function report and consultant letter verified on 6 November 2026.",
    recentSupporters: [
      { name: "Rakib H.", amount: 2000, time: "18 min ago" },
      { name: "Anonymous", amount: 1000, time: "52 min ago" },
      { name: "Tahmina B.", amount: 500, time: "3 hr ago" }
    ],
    featured: true,
    urgent: true
  },
  {
    id: "nusrat-medical-degree",
    title: "Keep Nusrat in her medical degree",
    category: "education",
    location: "Rajshahi",
    cover: px(8054852, 1000),
    gallery: [px(8054852, 1400), px(5934547, 1200), px(990432, 1200)],
    organiser: {
      name: "Sharmin Akter",
      avatar: "https://i.pravatar.cc/120?img=44",
      relation: "Nusrat's sister",
      verified: true
    },
    beneficiary: "Nusrat Jahan, 21",
    goal: 450000,
    raised: 396000,
    supporters: 874,
    endsAt: "2026-12-10T23:59:59+06:00",
    startedAt: "2026-10-30T12:00:00+06:00",
    summary: "A third-year MBBS student lost her father in September. Six months of fees stand between her and the ward.",
    story: [
      "Nusrat is in her third year at Rajshahi Medical College. Her father, a primary school teacher, died of a heart attack in September. He had borrowed against his salary to pay her first two years of fees and had promised to cover the rest after the harvest.",
      "The family's income is now her mother's small tailoring work and her sister Sharmin's salary at a pharmacy. They can cover food and rent, but not the ৳4,50,000 needed for the next three semesters, hostel seat and clinical supplies. Nusrat has not told her classmates; she still attends every class and takes notes for two friends who miss lectures.",
      "Her teachers describe her as one of the strongest students in her batch. She wants to specialise in paediatric medicine — the same department that treated her younger brother for pneumonia. “I have seen what a good doctor can do for a frightened family,” she wrote in her application. “I want to be that doctor for someone else.”",
      "Sharmin has uploaded the fee schedule, the admission letter and their father's death certificate. Every semester, the college receipts will be posted publicly. If Nusrat receives a scholarship in the meantime, the family has agreed to redirect the remaining funds to another student in her batch."
    ],
    budget: [
      { item: "Tuition for three semesters", amount: 240000 },
      { item: "Hostel seat and meals", amount: 96000 },
      { item: "Books and clinical equipment", amount: 34000 },
      { item: "Examination and registration fees", amount: 30000 },
      { item: "Travel home and back", amount: 25000 },
      { item: "A reliable second-hand laptop", amount: 25000 }
    ],
    updates: [
      {
        date: "10 Nov 2026",
        text: "We paid Nusrat's semester fee of ৳80,000 this morning. The college receipt is with her sister. Nusrat sat her pharmacology exam the same day and thinks she passed.",
        image: px(5934547, 900)
      },
      {
        date: "30 Oct 2026",
        text: "Campaign verified. Admission letter, fee schedule and death certificate checked with the college administration.",
        image: ""
      }
    ],
    documentsNote: "University admission letter, official fee schedule and death certificate verified on 3 November 2026.",
    recentSupporters: [
      { name: "Mahmud K.", amount: 3000, time: "9 min ago" },
      { name: "Anonymous", amount: 1000, time: "41 min ago" },
      { name: "Farhan A.", amount: 500, time: "2 hr ago" },
      { name: "Ayesha R.", amount: 2000, time: "4 hr ago" }
    ],
    featured: true,
    urgent: false
  },
  {
    id: "chandpur-library",
    title: "A library for 400 village children",
    category: "education",
    location: "Chandpur",
    cover: px(3992949, 1000),
    gallery: [px(3992949, 1400), px(990432, 1200), px(8617938, 1200)],
    organiser: {
      name: "Abdul Karim",
      avatar: "https://i.pravatar.cc/120?img=60",
      relation: "Head teacher, Char Bishnupur",
      verified: true
    },
    beneficiary: "400 children in Char Bishnupur",
    goal: 800000,
    raised: 328000,
    supporters: 551,
    endsAt: "2027-01-20T23:59:59+06:00",
    startedAt: "2026-11-01T08:00:00+06:00",
    summary: "A one-room school wants to turn its flooded storeroom into a reading room with 1,200 Bangla and English books.",
    story: [
      "Char Bishnupur Government Primary School has 400 students and no library. The only books are the free textbooks, kept in a tin trunk that the head teacher carries home during the monsoon. Every year, at least a dozen families lose their textbooks to flooding.",
      "The school has an unused storeroom at the back: 18 feet by 12, with a concrete floor and one window. The community has already cleared it. A local carpenter has offered to build the shelves at cost. What they need is books, a dry raised floor, two ceiling fans, reading desks and a small solar backup for the evening study group.",
      "The plan is simple. Every child gets a library card. Books go home in a waterproof bag. The reading room stays open until 7pm for students who do not have electricity at home. Twelve volunteers — including four former students now in college — will run it in shifts.",
      "The head teacher has been at the school for 17 years. He showed us the storeroom and a handwritten list of 1,200 titles the children asked for: science books in Bangla, adventure stories, a dictionary, and one atlas that is not from 1998. The full list is attached to the campaign documents."
    ],
    budget: [
      { item: "1,200 Bangla and English books", amount: 320000 },
      { item: "Shelving and a raised dry floor", amount: 140000 },
      { item: "Reading room repair and paint", amount: 180000 },
      { item: "Desks, chairs and two fans", amount: 80000 },
      { item: "Solar light and internet setup", amount: 50000 },
      { item: "Waterproof book bags", amount: 30000 }
    ],
    updates: [
      {
        date: "9 Nov 2026",
        text: "The storeroom has been emptied and measured. A local carpenter will start the raised floor next week. The community has donated 60 books to start the shelf.",
        image: px(990432, 900)
      },
      {
        date: "1 Nov 2026",
        text: "Verified with the head teacher and the union parishad. Land papers, the school letter and the book list are on file.",
        image: ""
      }
    ],
    documentsNote: "School land papers, head teacher's letter and itemised book list verified on 1 November 2026.",
    recentSupporters: [
      { name: "Anonymous", amount: 5000, time: "27 min ago" },
      { name: "Shafin N.", amount: 500, time: "1 hr ago" },
      { name: "Rumana P.", amount: 1000, time: "5 hr ago" }
    ],
    featured: false,
    urgent: false
  },
  {
    id: "sylhet-flood-relief",
    title: "Emergency relief for Sylhet families",
    category: "emergency",
    location: "Sylhet",
    cover: px(32988664, 1000),
    gallery: [px(32988664, 1400), px(12552888, 1200), px(37370857, 1200)],
    organiser: {
      name: "Sylhet Volunteer Circle",
      avatar: "https://i.pravatar.cc/120?img=11",
      relation: "Local volunteer group",
      verified: true
    },
    beneficiary: "640 families in Gowainghat",
    goal: 1500000,
    raised: 1395000,
    supporters: 2108,
    endsAt: "2026-11-24T23:59:59+06:00",
    startedAt: "2026-11-06T06:00:00+06:00",
    summary: "Three days of rain left 640 families without dry food or clean water. Volunteers are delivering by boat.",
    story: [
      "On 5 November, the Surma rose faster than the forecast. By morning, 640 families in three unions of Gowainghat were cut off, their kitchens underwater and their tube wells contaminated. The local market is closed; the nearest dry road is a 40-minute boat ride away.",
      "Sylhet Volunteer Circle has 34 members, most of them students and small traders from Sylhet city. They have two rented boats, a list of affected households from the union parishad, and a rule: every delivery is photographed with the family's consent and logged against a household number.",
      "The immediate need is a seven-day dry food package per family — rice, lentils, oil, salt, sugar, dry fish, matches and water purification tablets — plus a hygiene kit for households with children under five. The team is also keeping two boats on standby for medical evacuations.",
      "This is an emergency campaign, so the team is spending as money arrives rather than waiting for the goal. The first 210 families received packages on 12 November. Every purchase is posted in the updates tab with the market receipt."
    ],
    budget: [
      { item: "Dry food packages — 640 families", amount: 600000 },
      { item: "Water purification and jerrycans", amount: 240000 },
      { item: "Shelter kits — tarpaulin and rope", amount: 360000 },
      { item: "Medicine and first-aid kits", amount: 180000 },
      { item: "Boat rental and transport", amount: 120000 }
    ],
    updates: [
      {
        date: "12 Nov 2026",
        text: "First 210 family packages delivered in Gowainghat. Each package is photographed with its household number. Two more boat trips are planned for tomorrow.",
        image: px(12552888, 900)
      },
      {
        date: "8 Nov 2026",
        text: "Emergency verification complete. Union parishad beneficiary list and flood photos checked by our team. The first purchase receipt is attached.",
        image: px(32988664, 900)
      }
    ],
    documentsNote: "Union parishad letter, flood photographs and 640-family beneficiary list verified 12 November 2026.",
    recentSupporters: [
      { name: "Anonymous", amount: 10000, time: "4 min ago" },
      { name: "Tahmid S.", amount: 5000, time: "21 min ago" },
      { name: "Mehjabin A.", amount: 1000, time: "49 min ago" },
      { name: "Anonymous", amount: 500, time: "1 hr ago" }
    ],
    featured: true,
    urgent: true
  },
  {
    id: "cyclone-remal-homes",
    title: "Rebuild 42 homes after Cyclone Remal",
    category: "emergency",
    location: "Khulna",
    cover: px(16313103, 1000),
    gallery: [px(16313103, 1400), px(31640239, 1200), px(4170461, 1200)],
    organiser: {
      name: "Koyra Reconstruction Committee",
      avatar: "https://i.pravatar.cc/120?img=33",
      relation: "Community committee",
      verified: true
    },
    beneficiary: "42 families in Koyra",
    goal: 1800000,
    raised: 1728000,
    supporters: 1840,
    endsAt: "2026-11-02T23:59:59+06:00",
    startedAt: "2026-09-18T09:00:00+06:00",
    summary: "The goal was reached and the campaign closed after 42 roofs were rebuilt. Thank you — receipts are in the updates.",
    story: [
      "Cyclone Remal took the roofs off 42 homes in two villages of Koyra. Most are single-room houses with mud walls and tin roofs; the same families rebuilt after Aila and Amphan. This time the committee decided to do it together, with a shared stock of tin, bamboo and labour.",
      "The campaign reached its target on 1 November and closed the next day. All 42 roofs have been replaced, with a raised wooden frame to make the next storm easier to survive. The final ৳72,000 was spent on storm straps and a community tool kit.",
      "This page stays online as a record. The updates tab has the purchase ledger, the family list and photographs of every finished roof. The committee is not accepting new contributions for this campaign."
    ],
    budget: [
      { item: "Corrugated tin sheets", amount: 720000 },
      { item: "Bamboo, timber and straps", amount: 320000 },
      { item: "Carpenter and labour wages", amount: 420000 },
      { item: "Tools and shared equipment", amount: 160000 },
      { item: "Transport and loading", amount: 180000 }
    ],
    updates: [
      {
        date: "3 Nov 2026",
        text: "Campaign closed at 96% of the goal thanks to a final contribution from a Dhaka school. All 42 roofs are finished. The complete ledger is available on request.",
        image: px(4170461, 900)
      },
      {
        date: "24 Oct 2026",
        text: "Roof number 31 is up. The last 11 houses are waiting for a dry spell so the frames can be treated with preservative.",
        image: px(16313103, 900)
      }
    ],
    documentsNote: "Ward member list, damage assessment and photographs of all 42 families verified 20 October 2026.",
    recentSupporters: [
      { name: "Anonymous", amount: 20000, time: "2 days ago" },
      { name: "Koyra Alumni Assoc.", amount: 50000, time: "4 days ago" },
      { name: "Sabbir A.", amount: 1000, time: "6 days ago" }
    ],
    featured: false,
    urgent: false
  },
  {
    id: "char-water-wells",
    title: "Clean water for three Char villages",
    category: "community",
    location: "Kurigram",
    cover: px(11612595, 1000),
    gallery: [px(11612595, 1400), px(35137859, 1200), px(32200999, 1200)],
    organiser: {
      name: "Nadia Islam",
      avatar: "https://i.pravatar.cc/120?img=52",
      relation: "Water engineer, Shokti volunteer",
      verified: true
    },
    beneficiary: "1,100 people in three villages",
    goal: 750000,
    raised: 412500,
    supporters: 613,
    endsAt: "2027-02-15T23:59:59+06:00",
    startedAt: "2026-10-25T10:00:00+06:00",
    summary: "Three deep tube wells will replace shallow wells contaminated with arsenic and floodwater.",
    story: [
      "In Char Rajibpur and two neighbouring villages, the shallow wells are tested every year and every year the arsenic reading is too high. During the monsoon, the same wells go under floodwater. Families either drink it or walk 3km to a school tap.",
      "A DPHE survey in September identified three safe sites for deep tube wells, each with a concrete platform and soak pit. The sites are on higher ground and the water will be tested by a government lab before the wells are handed over. A local caretaker in each village will be trained to maintain the pump and keep the platform clean.",
      "The budget is based on three quotes. The contractor has agreed to a 12-month workmanship guarantee. The union parishad has approved the sites and will help settle any land permission. Once complete, the wells will serve about 1,100 people, including the primary school and the mosque.",
      "Nadia, the volunteer engineer, visits the char every other Friday. She grew up in Kurigram and knows how much a 3km walk costs a family in the dry season. “This is not a grand project,” she says. “It is three wells. But it changes who has to wake up at 5am.”"
    ],
    budget: [
      { item: "Three deep tube wells", amount: 360000 },
      { item: "Concrete platforms and soak pits", amount: 150000 },
      { item: "Arsenic and bacterial testing", amount: 75000 },
      { item: "Caretaker training and spare parts", amount: 60000 },
      { item: "Drilling labour and transport", amount: 105000 }
    ],
    updates: [
      {
        date: "8 Nov 2026",
        text: "Site one has been marked and the land permission signed. Drilling is scheduled for the first week of December. The DPHE survey report is attached to the documents tab.",
        image: px(32200999, 900)
      },
      {
        date: "25 Oct 2026",
        text: "Verified with the union parishad and DPHE. Three sites, three quotes and the arsenic test history are on file.",
        image: ""
      }
    ],
    documentsNote: "DPHE survey, arsenic test history and union parishad site approval verified 9 November 2026.",
    recentSupporters: [
      { name: "Anika R.", amount: 2500, time: "31 min ago" },
      { name: "Anonymous", amount: 500, time: "2 hr ago" },
      { name: "Jahangir A.", amount: 1000, time: "6 hr ago" }
    ],
    featured: true,
    urgent: false
  },
  {
    id: "school-kitchen",
    title: "A kitchen that feeds 300 students",
    category: "community",
    location: "Dhaka",
    cover: px(6646987, 1000),
    gallery: [px(6646987, 1400), px(6646926, 1200), px(6647027, 1200)],
    organiser: {
      name: "Rokeya Foundation",
      avatar: "https://i.pravatar.cc/120?img=45",
      relation: "Community kitchen team",
      verified: true
    },
    beneficiary: "300 students in Korail",
    goal: 480000,
    raised: 480000,
    supporters: 540,
    endsAt: "2026-12-31T23:59:59+06:00",
    startedAt: "2026-09-01T07:00:00+06:00",
    summary: "Fully funded. A hot lunch every school day for a year, cooked by six women from the community.",
    story: [
      "The Korail learning centre runs two shifts for 300 children who work or help at home during the day. Until last year, many came to class without breakfast. The centre's cook, Rokeya, started making a simple lunch from her own kitchen: rice, dal, a vegetable and an egg twice a week.",
      "The campaign was fully funded on 30 October. The money covers a year of ingredients, gas, utensils and a small stipend for six women who cook and serve in rotation. The kitchen now opens at 10:30am and every child gets one plate, every school day.",
      "Attendance has risen from 71% to 93% since the meals began. The centre's teacher, Ms. Nasrin, says the change is not only about hunger: “When a child knows lunch is coming, they stay for the second class.”",
      "This campaign is now closed. The team posts a monthly meal count and grocery bill in the updates tab. Any surplus at the end of the year will go to the centre's school supplies fund."
    ],
    budget: [
      { item: "Rice, lentils and oil", amount: 210000 },
      { item: "Vegetables, eggs and fish", amount: 96000 },
      { item: "Gas and cooking fuel", amount: 66000 },
      { item: "Utensils and storage", amount: 48000 },
      { item: "Cook stipends — six women", amount: 60000 }
    ],
    updates: [
      {
        date: "30 Oct 2026",
        text: "Fully funded! 540 people contributed. The first month's groceries were bought the same afternoon and lunch was served on Sunday as usual.",
        image: px(6646926, 900)
      },
      {
        date: "12 Oct 2026",
        text: "The new stove and storage shelves are installed. We served 1,284 plates last week — the highest since the kitchen opened.",
        image: px(6646987, 900)
      }
    ],
    documentsNote: "School agreement, kitchen licence and monthly meal plan verified 5 November 2026.",
    recentSupporters: [
      { name: "Anonymous", amount: 10000, time: "3 days ago" },
      { name: "Korail Parents Group", amount: 25000, time: "5 days ago" },
      { name: "Nabila H.", amount: 500, time: "1 week ago" }
    ],
    featured: true,
    urgent: false
  },
  {
    id: "street-dog-shelter",
    title: "A safe shelter for 60 street dogs",
    category: "animals",
    location: "Dhaka",
    cover: px(4697573, 1000),
    gallery: [px(4697573, 1400), px(32691374, 1200), px(16465605, 1200)],
    organiser: {
      name: "Obhoy Animal Rescue",
      avatar: "https://i.pravatar.cc/120?img=15",
      relation: "Rescue team",
      verified: true
    },
    beneficiary: "60 rescued street dogs",
    goal: 500000,
    raised: 235000,
    supporters: 347,
    endsAt: "2027-01-10T23:59:59+06:00",
    startedAt: "2026-10-22T11:00:00+06:00",
    summary: "A rented compound in Savar needs kennels, food and sterilisation for dogs rescued from the Dhaka streets.",
    story: [
      "Obhoy has been rescuing injured street dogs since 2019, mostly from the roads around Gabtoli and Mirpur. For years the team kept dogs in volunteers' homes. In September they found a rented compound in Savar with a shaded yard and a boundary wall — enough space for 60 dogs, if they can build proper kennels.",
      "The dogs arrive with broken legs, mange, infected wounds or worse. Every dog is examined by a vet, treated, vaccinated and sterilised before being put up for adoption. The team does not put healthy dogs down and does not relocate them to another city.",
      "The campaign covers six months of rent, food, medicine, sterilisation and transport. The compound has space for a small isolation room and a washing area. Volunteers come on Fridays and Sundays; the team is also looking for two regular feeders for the evening shift.",
      "The cover photo was taken at the compound in October. The two puppies in it were found in a cement sack near the flyover. Both have been treated and are now waiting for a family."
    ],
    budget: [
      { item: "Compound rent — six months", amount: 180000 },
      { item: "Dog food and clean water", amount: 140000 },
      { item: "Sterilisation and vaccination", amount: 90000 },
      { item: "Medicine and wound care", amount: 60000 },
      { item: "Rescue transport and kennels", amount: 30000 }
    ],
    updates: [
      {
        date: "10 Nov 2026",
        text: "Four new kennels are finished. Two dogs — Rani and Bhai — were adopted this week. Eight more are waiting for a home.",
        image: px(16465605, 900)
      },
      {
        date: "22 Oct 2026",
        text: "Campaign verified. We checked the shelter lease, the vet's treatment log and photographs of the rescued dogs.",
        image: ""
      }
    ],
    documentsNote: "Shelter lease, rescue photographs and veterinary treatment log verified 7 November 2026.",
    recentSupporters: [
      { name: "Anonymous", amount: 1000, time: "15 min ago" },
      { name: "Raisa K.", amount: 500, time: "1 hr ago" },
      { name: "Shuvo D.", amount: 2000, time: "4 hr ago" }
    ],
    featured: false,
    urgent: false
  },
  {
    id: "working-animal-vet-camp",
    title: "Free vet camp for working animals",
    category: "animals",
    location: "Cumilla",
    cover: px(7468978, 1000),
    gallery: [px(7468978, 1400), px(6235119, 1200), px(9986352, 1200)],
    organiser: {
      name: "Dr. Fahim Chowdhury",
      avatar: "https://i.pravatar.cc/120?img=68",
      relation: "Veterinarian",
      verified: true
    },
    beneficiary: "280 horses, donkeys and dogs",
    goal: 300000,
    raised: 207000,
    supporters: 289,
    endsAt: "2026-12-05T23:59:59+06:00",
    startedAt: "2026-10-31T08:00:00+06:00",
    summary: "One weekend, four vets, free treatment and medicine for the animals that pull carts in Cumilla.",
    story: [
      "In the cart stands around Cumilla, horses and donkeys work ten-hour days on hard roads. Most owners cannot afford a vet visit until an animal stops eating or collapses. Dr. Fahim has run a free camp every winter for four years; this year the cost of medicine has nearly doubled.",
      "The camp will run for two days at the Cumilla Livestock Office grounds. Four vets and twelve volunteers will check hooves, teeth, eyes and wounds, treat infections, deworm and vaccinate. Each animal goes home with a small care kit and a printed card with the owner's name and the next check-up date.",
      "Last year the team treated 190 animals in one weekend. This year they expect 280. The budget covers medicine, consumables, vet honorariums, a shaded waiting area and transport for animals that cannot walk to the site.",
      "The camp is free for every owner. No animal is turned away for lack of a harness or paperwork. If there is money left over, it buys winter blankets for the oldest cart horses — the ones most likely to be abandoned when they can no longer work."
    ],
    budget: [
      { item: "Medicine and vaccinations", amount: 110000 },
      { item: "Four vets and support staff", amount: 80000 },
      { item: "Hoof tools and consumables", amount: 50000 },
      { item: "Animal transport", amount: 35000 },
      { item: "Shade, water and blankets", amount: 25000 }
    ],
    updates: [
      {
        date: "9 Nov 2026",
        text: "The camp date is confirmed for 28–29 November at the Cumilla Livestock Office. 164 animals have already been registered by local cart owners.",
        image: px(6235119, 900)
      },
      {
        date: "31 Oct 2026",
        text: "Verified with the veterinary council and the livestock office. Medicine quotes and the camp schedule are attached.",
        image: ""
      }
    ],
    documentsNote: "Veterinary council registration, camp schedule and medicine quotes verified 2 November 2026.",
    recentSupporters: [
      { name: "Anonymous", amount: 3000, time: "38 min ago" },
      { name: "Tania S.", amount: 500, time: "2 hr ago" },
      { name: "Cumilla Pet Lovers", amount: 8000, time: "1 day ago" }
    ],
    featured: false,
    urgent: false
  },
  {
    id: "rahima-tailoring-shop",
    title: "Rahima's tailoring shop, rebuilt",
    category: "business",
    location: "Rangpur",
    cover: px(33078826, 1000),
    gallery: [px(33078826, 1400), px(6764997, 1200), px(27872045, 1200)],
    organiser: {
      name: "Rahima Begum",
      avatar: "https://i.pravatar.cc/120?img=49",
      relation: "Shop owner",
      verified: true
    },
    beneficiary: "Rahima Begum, 41",
    goal: 250000,
    raised: 180000,
    supporters: 214,
    endsAt: "2027-01-31T23:59:59+06:00",
    startedAt: "2026-11-03T09:00:00+06:00",
    summary: "A fire took her machines and fabric. ৳2,50,000 buys two machines, stock and a fresh start.",
    story: [
      "Rahima has stitched clothes in Rangpur for 19 years. Her shop, a rented room near the Dhaka Bus Stand, had two sewing machines, a cutting table and a small rack of fabric. On 26 October, a fire in the neighbouring tea stall spread through the row and destroyed almost everything.",
      "She saved her ledger and her daughter's school certificate. The machines were too heavy to carry out. Her three apprentices — all young women from nearby villages — have no work until the shop reopens. The landlord has agreed to hold the room for two months without rent.",
      "Rahima has quotes for two industrial machines, a used overlocker, fabric stock, a new cutting table and electrical wiring. She has also been offered a six-month contract to stitch school uniforms for a local madrasa, starting in January — if she can deliver on time.",
      "Before the fire, Rahima was training her apprentices to run the shop themselves. “I am not asking for a new life,” she says. “I am asking for my machines back. The rest I can do.”"
    ],
    budget: [
      { item: "Two industrial sewing machines", amount: 85000 },
      { item: "Fabric and thread stock", amount: 70000 },
      { item: "Shop deposit and advance rent", amount: 55000 },
      { item: "Electrical work and signboard", amount: 20000 },
      { item: "Apprentice training allowance", amount: 20000 }
    ],
    updates: [
      {
        date: "11 Nov 2026",
        text: "One machine has been ordered and the shop wiring is fixed. Rahima has started taking measurements again, using a borrowed machine at her neighbour's house.",
        image: px(27872045, 900)
      },
      {
        date: "3 Nov 2026",
        text: "Campaign verified. Rent agreement, machine invoice and fire damage photographs checked with the local fire service.",
        image: ""
      }
    ],
    documentsNote: "Shop rent agreement, machine invoice and fire damage photographs verified 10 November 2026.",
    recentSupporters: [
      { name: "Anonymous", amount: 2500, time: "22 min ago" },
      { name: "Rangpur Women's Forum", amount: 15000, time: "1 day ago" },
      { name: "Sadia I.", amount: 500, time: "2 days ago" }
    ],
    featured: false,
    urgent: false
  },
  {
    id: "karim-grocery-fire",
    title: "Karim Mia's shop after the fire",
    category: "business",
    location: "Narayanganj",
    cover: px(16319673, 1000),
    gallery: [px(16319673, 1400), px(4177709, 1200), px(37796900, 1200)],
    organiser: {
      name: "Jasim Uddin",
      avatar: "https://i.pravatar.cc/120?img=13",
      relation: "Karim's nephew",
      verified: true
    },
    beneficiary: "Karim Mia, 63",
    goal: 350000,
    raised: 283500,
    supporters: 463,
    endsAt: "2026-11-20T23:59:59+06:00",
    startedAt: "2026-10-28T07:00:00+06:00",
    summary: "A corner shop that fed a lane for 30 years burned down. The family needs stock and a new counter.",
    story: [
      "Karim Mia's shop sits at the mouth of a narrow lane in Fatullah. For 30 years he has sold rice, lentils, soap, biscuits and single cigarettes to the families around him. On 21 October, an electrical fire destroyed the stock and the wooden counter. Nobody was hurt, but the family lost nearly everything they had.",
      "Karim is 63 and has no other income. His wife is diabetic; his nephew Jasim helps out on weekends. The shop licence and the rent agreement survived in a metal box. Neighbours have cleared the space and a local carpenter has offered to rebuild the counter at cost.",
      "The campaign covers new stock, a small refrigerator for dairy and cold drinks, shelves, wiring and the shop's outstanding supplier bills. Karim wants to reopen before Eid so the families in the lane do not have to walk to the bazaar.",
      "He has kept a handwritten list of every supplier he owes and refused to let Jasim hide any of it. “If people help me,” he said, “they should know where the money goes first.”"
    ],
    budget: [
      { item: "Rice, lentils, oil and dry goods", amount: 160000 },
      { item: "Shelves, counter and small fridge", amount: 90000 },
      { item: "Shop repair and wiring", amount: 55000 },
      { item: "Supplier dues and licence renewal", amount: 25000 },
      { item: "Transport and loading", amount: 20000 }
    ],
    updates: [
      {
        date: "13 Nov 2026",
        text: "The new counter is in. Karim hopes to open on Sunday with a small stock of rice, lentils and soap. The fridge arrives next week.",
        image: px(4177709, 900)
      },
      {
        date: "28 Oct 2026",
        text: "Verified with the fire service and the local ward office. The damage report and supplier list are on file.",
        image: ""
      }
    ],
    documentsNote: "Fire service report, stock loss list and shop licence verified 13 November 2026.",
    recentSupporters: [
      { name: "Anonymous", amount: 5000, time: "6 min ago" },
      { name: "Fatullah Bazaar Committee", amount: 20000, time: "5 hr ago" },
      { name: "Rifat H.", amount: 1000, time: "8 hr ago" }
    ],
    featured: true,
    urgent: true
  },
  {
    id: "sabbir-admission-fees",
    title: "Sabbir's engineering admission fees",
    category: "education",
    location: "Barishal",
    cover: px(771317, 1000),
    gallery: [px(771317, 1400), px(37898351, 1200), px(9829305, 1200)],
    organiser: {
      name: "Sabbir Hossain",
      avatar: "https://i.pravatar.cc/120?img=7",
      relation: "Student",
      verified: true
    },
    beneficiary: "Sabbir Hossain, 19",
    goal: 200000,
    raised: 142000,
    supporters: 198,
    endsAt: "2026-12-08T23:59:59+06:00",
    startedAt: "2026-11-04T10:00:00+06:00",
    summary: "A rickshaw driver's son got into BUET. The admission and first-semester costs are due on 1 December.",
    story: [
      "Sabbir's father pulls a rickshaw in Barishal. His mother stitches kantha quilts at home. In September, Sabbir sat the BUET admission test and ranked 287th. He was the first student from his government school to get in.",
      "The admission fee, first-semester tuition, hostel seat and books total ৳2,00,000. The family has saved ৳18,000. A local teacher has started a tuition class for younger students, and Sabbir is teaching there three evenings a week, but the deadline is 1 December.",
      "Sabbir has uploaded his admission letter, the official fee receipt and his father's income certificate. The university has a small hardship fund, but it only opens after enrolment. This campaign covers the gap so he can register on time and apply for the fund in his second semester.",
      "He wants to study civil engineering and come back to design better drainage for Barishal's lanes. “I know exactly how the water rises,” he said. “I have walked through it every monsoon.”"
    ],
    budget: [
      { item: "Admission and registration fee", amount: 60000 },
      { item: "First-semester tuition", amount: 80000 },
      { item: "Hostel seat and meals", amount: 35000 },
      { item: "Books and drawing equipment", amount: 15000 },
      { item: "Travel to Dhaka", amount: 10000 }
    ],
    updates: [
      {
        date: "12 Nov 2026",
        text: "The university confirmed the payment deadline is 1 December. We have paid ৳60,000 of the admission fee; ৳80,000 is still needed for the first semester.",
        image: px(37898351, 900)
      },
      {
        date: "4 Nov 2026",
        text: "Verified. Admission letter, fee schedule and guardian income certificate checked with the university office.",
        image: ""
      }
    ],
    documentsNote: "Admission letter, fee schedule and guardian income certificate verified 4 November 2026.",
    recentSupporters: [
      { name: "Anonymous", amount: 1000, time: "11 min ago" },
      { name: "BUET Batch 18", amount: 10000, time: "3 hr ago" },
      { name: "Shahidul I.", amount: 500, time: "7 hr ago" }
    ],
    featured: false,
    urgent: false
  }
];

window.STORIES = [
  {
    id: "rafi",
    category: "Medical",
    title: "Rafi rang the bell",
    front: px(30789962, 900),
    after: px(17022785, 900),
    summary: "1,264 supporters funded 11 months of leukaemia treatment. Rafi finished his last intensive cycle in October.",
    quote: "The hospital let him ring the end-of-treatment bell. He rang it so hard the nurse laughed.",
    person: "Farhana Akter · Rafi's mother",
    stat: "৳9,18,000 raised"
  },
  {
    id: "nusrat",
    category: "Education",
    title: "Nusrat stayed in the ward",
    front: px(8054852, 900),
    after: px(9829305, 900),
    summary: "874 people covered three semesters of MBBS fees. She is now in her fourth year and tutoring junior students.",
    quote: "I did not have to choose between my degree and my family. That is what this money bought.",
    person: "Nusrat Jahan · Medical student",
    stat: "৳4,12,000 raised"
  },
  {
    id: "water",
    category: "Community",
    title: "Three wells, one dry walk",
    front: px(35137859, 900),
    after: px(11612595, 900),
    summary: "Three deep tube wells now serve 1,100 people in Kurigram. The 5am walk to the school tap is over.",
    quote: "My daughter used to miss the first class because of the water line. Now she leaves after breakfast.",
    person: "Nadia Islam · Water engineer",
    stat: "৳7,50,000 funded"
  },
  {
    id: "roof",
    category: "Emergency",
    title: "Forty-two roofs, nine weeks",
    front: px(4170461, 900),
    after: px(7296758, 900),
    summary: "Cyclone Remal took the roofs in Koyra. The community rebuilt every one before the next rain.",
    quote: "We stopped waiting for someone to come. We bought the tin together.",
    person: "Koyra Reconstruction Committee",
    stat: "42 homes rebuilt"
  }
];

window.TESTIMONIALS = [
  {
    quote: "I gave ৳500 on a Tuesday. By Friday there was a photo of the medicine box with my name in the update. That is the first time a donation of mine felt like a real thing.",
    name: "Tahmid Sarwar",
    role: "Supporter since 2024 · Dhanmondi",
    img: "https://i.pravatar.cc/100?img=59"
  },
  {
    quote: "I was nervous about sending money to a website. The team called me, explained how they checked the hospital papers, and sent the receipt the same day. Nothing was hidden.",
    name: "Ayesha Rahman",
    role: "Monthly supporter · Chattogram",
    img: "https://i.pravatar.cc/100?img=32"
  },
  {
    quote: "We raised for my father's dialysis in eleven days. The WhatsApp updates were easy to share with my cousins abroad. The TrxID system meant every taka could be traced.",
    name: "Imran Hossain",
    role: "Campaign organiser · Mirpur",
    img: "https://i.pravatar.cc/100?img=12"
  },
  {
    quote: "I have supported four campaigns. What keeps me here is the boring stuff: receipts, dates, and a phone number that actually answers when I ask a question.",
    name: "Mehjabin Alam",
    role: "Teacher and supporter · Sylhet",
    img: "https://i.pravatar.cc/100?img=45"
  }
];

window.FAQS = [
  {
    q: "How do I know a campaign is real?",
    a: "Every campaign is reviewed by our team before it goes live. We check the beneficiary's identity, the organiser's phone number and any supporting documents — hospital papers, admission letters, fire reports or union parishad lists. The documents note on each campaign tells you what was verified and when. We never publish medical records or ID numbers publicly."
  },
  {
    q: "Where does my money go?",
    a: "You pay the organiser directly through bKash, Nagad, Rocket or a bank transfer using the numbers on the contribute page. Shokti does not hold your money. You send the transaction ID to the organiser and our team on WhatsApp so the contribution can be logged. The optional platform tip (0%, 5% or 10%) is the only money that comes to Shokti, and it funds verification and payment fees."
  },
  {
    q: "What if a campaign does not reach its goal?",
    a: "The organiser still receives what was raised. Most campaigns spend money as it arrives, especially medical and emergency campaigns. If a campaign is cancelled before any spending, the organiser is asked to return contributions. Our refund policy explains the process and the evidence we ask for."
  },
  {
    q: "Can I contribute anonymously?",
    a: "Yes. Tick “Show me as anonymous” on the contribute page. Your name will not appear in the public supporter list or the WhatsApp message; the organiser will still see your phone number so they can thank you and resolve any payment issue."
  },
  {
    q: "How do I start a campaign for someone else?",
    a: "Use the start a campaign form. You will need your own phone number, the beneficiary's details, a clear story, a budget and permission from the beneficiary or their family. You will also need to send identity and supporting documents on WhatsApp. We review every request before it goes live — usually within two working days."
  },
  {
    q: "Do you take a commission?",
    a: "No commission is taken from a campaign's contributions. The platform is funded by optional tips from supporters and by a small fee paid by organisers for verification on large campaigns (disclosed before publishing). Every campaign page shows exactly how the budget will be spent."
  }
];
