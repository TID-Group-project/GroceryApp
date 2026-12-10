# WeShop

A shared grocery list for people who live together. Each person can keep private lists and share lists with their housemates. Changes on a shared list appear on the other phones within a few seconds, and a checked item shows who bought it.

**Live app:** https://tid-group-project.github.io/GroceryApp/

On a phone you can install it from the browser: _Add to Home screen_ (Android, Chrome) or _Share → Add to Home Screen_ (iPhone, Safari).

## Run it on your computer

You need **Node.js 20.19 or newer**.

1. Clone the repository and install the dependencies:

   ```
   git clone https://github.com/TID-Group-project/GroceryApp.git
   cd GroceryApp
   npm install
   ```

2. Create a file called `.env` in the project folder (next to `package.json`), and paste these three lines into it:

   ```
   VITE_PARSE_APP_ID=Nr3MwJlapHJuqZsEeerGW2eEsS31bQof1CeY07N6
   VITE_PARSE_JS_KEY=xAWXEhnCLVUuavBQ3lBSmJWumAOltvbQyUHhpS4i
   VITE_PARSE_SERVER_URL=https://parseapi.back4app.com
   ```

   These values are not secret: they are included in the app that every visitor's browser downloads. What protects the data is the permissions on the server (see _Back4App setup_ below). Without this file the app shows a blank page, and the console says `You need to call Parse.initialize before using Parse.`

3. Start the app:

   ```
   npm run dev
   ```

   Open the address that appears in the terminal (usually http://localhost:5173/GroceryApp/).

## Scripts

| Command          | What it does                                                                          |
| ---------------- | ------------------------------------------------------------------------------------- |
| `npm run dev`    | Runs the app on your computer and reloads it when you change the code                 |
| `npm run lint`   | Checks the code for common mistakes                                                   |
| `npm run build`  | Builds the app into the `dist/` folder                                                |
| `npm run deploy` | Builds the app and publishes it on GitHub Pages (needs push access to the repository) |

## Back4App setup (only if you want your own backend)

The values above connect to our Back4App app. To use your own instead, create an app on Back4App, put its App ID and JavaScript key in `.env`, and create these classes and columns:

| Class        | Column      | Type              |
| ------------ | ----------- | ----------------- |
| `List`       | `name`      | String            |
|              | `owner`     | Pointer → `_User` |
| `ListMember` | `list`      | Pointer → `List`  |
|              | `user`      | Pointer → `_User` |
| `Item`       | `name`      | String            |
|              | `done`      | Boolean           |
|              | `deleted`   | Boolean           |
|              | `list`      | Pointer → `List`  |
|              | `checkedBy` | Pointer → `_User` |

`_User` is Back4App's own class; the app only uses `username` and `password`.

**Class permissions** (Database → class → _Security_), for `List`, `ListMember` and `Item`:

- **Public:** nothing.
- **Authenticated:** Get, Find, Count, Create, Update, Delete.
- **Add field:** off for everyone. Create the columns yourself first.

For `_User`, _Authenticated_ needs at least **Get** and **Find**, so the owner can search for people to share a list with.

**Row permissions** are set by the app itself, so you do not need to set them by hand:

- a new list can be read and changed only by its owner;
- when the owner shares a list, the new member gets read and write access to the list and to all its items;
- a `ListMember` row can be read by every logged-in user and changed only by the owner of the list and by that member.

## How we work with Git

- `development` is the default branch. Each feature has its own branch, which is merged into `development`.
- `main` is updated from `development` when a version is ready to be released, and the deployed app is built from `main`.
