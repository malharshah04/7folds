# 7folds

A complete redesign of the Sevenfolds website, a Mumbai real estate company that builds and redevelops homes. It is a plain HTML, CSS and JavaScript website with Firebase Firestore as its database.

**No Firebase project is connected.** The database code is ready, but every key is blank. Until you add yours, the website shows the details saved in `js/data.js` and sends nothing anywhere.

## Features

- Opening animation with an Enter button, shown once per visit
- Home page slider with slide buttons and pause
- About us and Team pages
- Projects page with home sizes you can filter by 1, 2 or 3 BHK, distances, amenities and the MahaRERA number
- Enquiry form that checks what was typed and saves to Firestore
- Contact page with a map that opens larger
- Works on phones and computers, and by keyboard
- No links to other websites. Phone, email and social names are plain text.

## How it works

```mermaid
flowchart TD
    V[Visitor opens a page] --> S[js/site.js builds the page]
    S --> Q{Is js/firebase-config.js filled in?}
    Q -- No --> D[Show projects and team from js/data.js]
    Q -- Yes --> F[(Firestore)]
    F -- projects and team --> S
    F -- empty or unreachable --> D
```

What happens when someone sends an enquiry:

```mermaid
sequenceDiagram
    actor Visitor
    participant Form as Enquiry form
    participant Store as js/store.js
    participant DB as Firestore
    Visitor->>Form: Press Send enquiry
    Form->>Form: Check name, message, and mobile or email
    alt Firebase is not connected
        Form-->>Visitor: Say it was not sent, keep the text
    else Firebase is connected
        Form->>Store: sendEnquiry()
        Store->>DB: Add to enquiries
        DB->>DB: Check firestore.rules
        DB-->>Visitor: Enquiry sent
    end
```

## Libraries

| Library | Version | Used for |
| --- | --- | --- |
| Firebase JavaScript SDK | 13.5.1 | Reading projects and team, saving enquiries. Loaded from Google only after you add your keys. |
| firebase-admin | 14.7.0 | Optional. Copies `js/data.js` into Firestore. |

The website itself needs nothing installed.

## Start the project

1. Download or clone this repository.
2. Open `index.html` in a browser.

To run it on a local address instead, which is the better way to test Firebase:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Connect Firebase

### 1. Create the project and database

1. Open the [Firebase console](https://console.firebase.google.com) and create a project.
2. Open **Firestore Database** and create a database in **production mode**. Keep the name `(default)`. For visitors in Mumbai, choose the `asia-south1` location.

### 2. Add your keys

1. In **Project settings > General > Your apps**, add a **Web app**.
2. Firebase shows a `firebaseConfig` block. Copy each value into `js/firebase-config.js`.

| Value from Firebase | Where it goes |
| --- | --- |
| `apiKey` | `apiKey` in `js/firebase-config.js` |
| `authDomain` | `authDomain` in `js/firebase-config.js` |
| `projectId` | `projectId` in `js/firebase-config.js` |
| `storageBucket` | `storageBucket` in `js/firebase-config.js` |
| `messagingSenderId` | `messagingSenderId` in `js/firebase-config.js` |
| `appId` | `appId` in `js/firebase-config.js` |
| Service account key file | `serviceAccountKey.json` in the main folder, only for step 4 |

Visitors' browsers can see the values in `js/firebase-config.js`. That is normal for Firebase, and the rules in step 3 protect the data. The service account key is different: it gives full access, so never upload it. `.gitignore` already leaves it out.

### 3. Add the security rules

Open **Firestore Database > Rules**, replace everything there with the contents of `firestore.rules`, and press **Publish**.

| Collection | Visitors can | Visitors can't |
| --- | --- | --- |
| `projects` | Read | Change |
| `team` | Read | Change |
| `enquiries` | Send a complete enquiry | Read, change or delete |

### 4. Copy the projects and team into Firestore

This needs [Node.js](https://nodejs.org) 22 or newer.

1. In **Project settings > Service accounts**, press **Generate new private key**.
2. Save the file in the main folder as `serviceAccountKey.json`.
3. Run:

```bash
npm install
npm run seed
```

Running it again replaces the records that have the same id. You can skip this step, and the website will keep using `js/data.js`.

### 5. Check it

Send a test enquiry from the website. It should appear in **Firestore Database > Data > enquiries**.

## Database schema

Firestore creates each collection when its first record is saved, so there are no tables to set up.

```mermaid
erDiagram
    PROJECTS ||--o{ ENQUIRIES : "asked about in"
    PROJECTS {
        string id PK
        number order
        string name
        string registeredName
        string type
        string status
        string area
        string address
        string summary
        string developer
        string rera
        string completion
        string completionNote
        string site
        string wings
        string homesCount
        array homes "type, carpet"
        array amenities
        string parking
        array nearby "place, km"
    }
    TEAM {
        string id PK
        number order
        string name
        string focus
        string bio
    }
    ENQUIRIES {
        string id PK
        string name
        string email
        string mobile
        string company
        string designation
        string address
        string country
        string project FK
        string message
        string status
        timestamp createdAt
    }
```

`order` sets the position on the page. A record without `order` is not shown. `project` holds the project id, or is empty for a general enquiry.

## Change the content

| To change | Edit |
| --- | --- |
| Projects or team, Firebase not connected | `js/data.js` |
| Projects or team, Firebase connected | The records in the Firebase console, or `js/data.js` and then `npm run seed` |
| Text on a page | The `.html` file of that page |
| Colours and layout | `css/style.css` |
| Phone, email and address | The footer in each `.html` file, and `contactus.html` |

To read enquiries, open the `enquiries` collection in the Firebase console.

## Put it online

There is nothing to build. On Vercel, import the repository, choose **Other** as the framework, leave the build command empty, and set the output folder to `.`.

For Firebase Hosting:

```bash
npx firebase-tools login
npx firebase-tools deploy --project YOUR_PROJECT_ID
```

This publishes the website and `firestore.rules` together.

## Project structure

```text
7folds/
├── index.html            Home page and opening animation
├── aboutus.html
├── team.html
├── projects.html
├── enquiry.html
├── contactus.html
├── home.html             Sends old links to the home page
├── index-2.html          Sends old links to the home page
├── css/style.css
├── js/
│   ├── firebase-config.js   Your Firebase values go here
│   ├── data.js              Projects and team without Firebase
│   ├── store.js             Reads from and saves to Firestore
│   └── site.js              Slider, menu, map, projects and form
├── fonts/
├── images/
├── tools/seed.mjs        Copies js/data.js into Firestore
├── firestore.rules       Who can read and write
├── firebase.json         Firebase settings
└── package.json
```

## Where the information comes from

Company text, contact details and team come from the earlier Sevenfolds website. The project details come from public property listings, read in January 2027:

- [Square Yards](https://www.squareyards.com/mumbai-residential-property/sevenfolds-minal-and-madhavkunj/237511/project)
- [Property Butler](https://propertybutler.in/property/masterpiece-by-se7enfolds-PB17743596421692)
- [Ghar.tv](https://www.ghar.tv/sevenfolds-minal-and-madhavkunj-vile-parle-east-mumbai-okiw948773731)
- [Propi](https://www.propi.in/project/30858/minal-and-madhavkunj-vile-parle-east-mumbai)
- [Mumbai Property Exchange](https://www.mumbaipropertyexchange.com/builders-developers/sevenfolds/16295)

The listings disagree on prices, so the website shows none. They also differ on the number of homes and the completion date. Check project P51800053472 on the MahaRERA website before relying on any of it.

## Credits

**Designed and built by [Malhar Shah](https://github.com/malharshah04).**

- The logo and photographs come from the earlier Sevenfolds website and belong to their owners.
- The building illustrations and the sketch map were drawn for this redesign.
- The fonts are Alegreya and Figtree, under the SIL Open Font License in `fonts/LICENSE.txt`.

---

<p align="center">Made with love ❤️ by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
