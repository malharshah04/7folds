// The projects and team shown when Firebase isn't connected.
// tools/seed.mjs copies these same records into Firestore.
window.SITE_DATA = {
  projects: [
    {
      id: "minal-and-madhavkunj",
      order: 1,
      name: "Masterpiece",
      registeredName: "Minal and Madhavkunj",
      type: "Redevelopment",
      status: "Under construction",
      area: "Vile Parle East, Mumbai",
      address: "Shraddhanand Road, Navpada, Vile Parle East, Mumbai 400057",
      summary: "Two housing societies, Minal and Madhav Kunj, are being rebuilt as one address at the corner of Shraddhanand Road and Dixit Road.",
      developer: "SevenFolds Constructions LLP",
      rera: "P51800053472",
      completion: "31 December 2026",
      completionNote: "This is the completion date listed for the registration. Check the current date on the MahaRERA website.",
      site: "0.63 acres",
      wings: "2",
      homesCount: "51",
      homes: [
        { type: "1 BHK", carpet: 427 },
        { type: "1 BHK", carpet: 470 },
        { type: "2 BHK", carpet: 596 },
        { type: "2 BHK", carpet: 647 },
        { type: "3 BHK", carpet: 860 },
        { type: "3 BHK", carpet: 875 }
      ],
      amenities: [
        "Gym", "Walking track", "Multipurpose turf", "Children's play area",
        "Open-air theatre", "Gazebo and lounge", "Valet service",
        "Rooftop solar", "EV charging provision"
      ],
      parking: "One basement and one podium level, with a car lift and stack parking",
      nearby: [
        { place: "Nanavati English High School", km: 0.28 },
        { place: "Vile Parle railway station", km: 0.45 },
        { place: "Sathaye College", km: 0.6 },
        { place: "Nanavati Max Hospital", km: 1.2 },
        { place: "Airport, domestic terminal", km: 1.4 },
        { place: "Airport, international terminal", km: 4.1 }
      ]
    }
  ],
  team: [
    {
      id: "fawzan-khan",
      order: 1,
      name: "Fawzan Khan",
      focus: "Execution and sales",
      bio: "A young professional whose experience goes well beyond his years. He has worked across execution and sales, and has managed smooth delivery within the promised time. His determination makes him a valuable part of the company."
    },
    {
      id: "ashraf-khan",
      order: 2,
      name: "Ashraf Khan",
      focus: "Finance",
      bio: "He worked in the US for many years, and has spent more than two decades on the financial side of construction. He believes the quality of a home decides the quality of a life, and backs that with a no-nonsense approach."
    }
  ]
};
