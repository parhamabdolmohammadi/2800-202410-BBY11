# RoboRental

**Project 2800-202410-BBY11**

RoboRental is a web app for renting assistant robots. Users find robot stations near them on a map, pick a service (cleaning, cooking, tutoring, plumbing and more), and order a robot from the closest station that has one in stock. Business owners can restock stations with more robots, and admins manage the services and approve business owner requests.

---

## Table of contents

- [Features](#features)
- [Services offered](#services-offered)
- [User roles](#user-roles)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started (local)](#getting-started-local)
- [Environment variables](#environment-variables)
- [Seeding the database](#seeding-the-database)
- [Deploying to Render](#deploying-to-render)
- [Security](#security)
- [Team](#team)
- [Credits](#credits)

---

## Features

### Accounts and login
- **Sign up and log in** with a username, email and password. The fields are checked in the browser while typing and again on the server with Joi.
- **Google login** through Google OAuth 2.0 (optional; it turns on when Google credentials are set).
- **Forgot password:** the user gets a 6-digit one-time code by email. The code is valid for 15 minutes and allows 5 tries. After the code is verified, the user sets a new password that follows the same strength rules as signup.
- **Settings page:** edit your profile and change your password (both in popups), delete your account, or log out.

### Home page
- **Landing page** for visitors who aren't logged in, with an animated introduction to the app.
- **Service list** with the image, description and price of each service.
- **Search** services by name, with a reset button. An invalid or empty search shows a clear message.
- **AI assistant:** a chatbot widget (Sendbird, powered by GPT-4o) that helps users find the right service.
- **Easter egg:** the letters in the title play musical notes when clicked.
- **Become a business owner** button that links to the business owner request form.
- **Bottom tab bar** for logged-in users: Home, Saved, History and Account.

### Stations and map
- **Stations page:** a Google Map with a pin for each station, and a list of stations sorted by bookmarks and then by distance from the user's location.
- Clicking a pin scrolls to that station in the list, and clicking a pin opens a popup with the station's details.
- **Bookmarks:** save stations and see them later on the **Saved** page.
- **Station page:** shows the station's address, contact number and robots in stock, with an **Order** button. Business owners also see an **Add robots** button.
- When a station is out of stock, a popup links back to the Stations page.
- **Order Service** on a service picks the nearest station that has a robot in stock.

### Ordering (customers)
- **Checkout:** choose to pay by credit card or PayPal and enter a delivery address. Card number, expiry date, CVV, PayPal email and address formats are all validated. Payment is simulated, so nothing is charged.
- **Remember payment info** to use it again next time. The CVV is never stored, and saved details are deleted when "Remember" is off.
- The price is calculated on the server, and a robot is taken from the station only if one is in stock, in a single atomic step.
- **Confirmation page** with the order ID. Refreshing the page or editing the URL never creates a duplicate order.
- **Robots return automatically** to their station 1 hour after the order, even if the server restarts.
- **History page:** ongoing and past orders with the service, total, payment type, time and order ID.

### Business owners
- **Business owner request form:** name, contact details, business name and address, date of birth, gender and a description. Every field is validated, and the form shows the user's own typing again if something is wrong.
- **Emails:** the applicant gets a "request received" email, and the RoboRental team gets an email with the details and a link to review the request.
- **Business checkout:** add robots to a station. A station can hold at most 20 robots, which is checked on the server.
- **Business confirmation page** after robots are added.

### Admin
- **Admin page:** see all pending business owner requests, then approve (promote) or demote users. Approved users get a congratulations email.
- **Manage services:** create, edit and delete services, including name, description, price and image. Uploaded images (5 MB max) are stored directly in MongoDB and served from `/service-image/:id`.

### Launch emails
- **Before-launch page** where visitors sign up with their email to hear when the app launches. They get a "launching soon" email.
- A hidden admin-only page, set by `SEND_EMAILS_PAGE_NAME`, sends a "we've launched" email to everyone on the list.

### Other pages
- Privacy Policy and Terms & Conditions pages.
- Styled error pages (404, 500 and others).

---

## Services offered

| | | |
|---|---|---|
| Health care | Wellness and Mental Health services | Cleaning |
| Cooking | Middle school education | High school education |
| Education for adults | Building Construction | Electrical |
| Plumbing | Landscaping | IT and computer support |
| Finance and Insurance consulting | Childcare | Food Service |
| Training services | Fitness | Pest Removal Services |

These are loaded from `service.json` by the seed script. Admins can add, edit or remove services from the **Manage services** page.

---

## User roles

| Role | Can do |
|---|---|
| **Visitor** | See the landing page, sign up, log in, join the launch email list |
| **User** | Everything above, plus search and order services, use the map, bookmark stations, see history, request to become a business owner |
| **Business owner** | Everything a user can, plus add robots to stations and use the Admin tab |
| **Admin** | Approve business owner requests, promote and demote users, manage services |

> In the database, business owners and admins share one role: `user_type: "admin"`.

---

## Tech stack

**Backend:** Node.js 22, Express, EJS templates, MongoDB Atlas (official driver), express-session with connect-mongo, Passport (Google OAuth 2.0), bcrypt, crypto-js (AES), Joi, Multer, Nodemailer (Gmail)

**Frontend:** HTML, CSS, JavaScript, Bootstrap, jQuery, Browserify (for client-side validation), Google Maps JavaScript API, Sendbird AI chatbot widget

**Tools:** Git and GitHub, nodemon, Render (hosting)

---

## Project structure

```
index.js                 Express app: all routes and server logic
auth.js                  Google OAuth (Passport) setup
databaseConnection.js    MongoDB connection
seed.js                  Seeds services and sample stations; promotes a user to admin
service.json             The list of services used by the seed script
login-joi-schema.js      Login validation rules
signup-joi-schema.js     Signup / password validation rules
clientSideValidator.js   Browser validation (bundled into public/ by Browserify)
utils.js                 Small helpers
views/                   EJS pages (and views/templates for shared header/footer)
scripts/                 Front-end JavaScript for each page
css/                     Stylesheets
images/, audio/, favicon/  Static assets
public/                  Built and public files
```

---

## Getting started (local)

**Requirements:** Node.js 22, a MongoDB Atlas cluster, and (optionally) a Gmail account with an app password and Google Cloud credentials.

```bash
git clone https://github.com/parhamabdolmohammadi/2800-202410-BBY11.git
cd 2800-202410-BBY11
npm install
cp .env.example .env      # then fill in the values (see below)
npm run seed              # add services and sample stations
npm run watch             # build + start, restarts on changes
```

Open http://localhost:3001.

- `npm start` builds the client-side validator, then starts the server.
- `npm run watch` does the same and restarts on file changes. Use one of these, not `node index.js`, or client-side validation won't work.

---

## Environment variables

Copy `.env.example` to `.env` and fill in:

| Variable | Description |
|---|---|
| `PORT` | Local port (default `3001`). Don't set this on Render. |
| `MONGODB_HOST` | Atlas host, e.g. `cluster0.abc123.mongodb.net` |
| `MONGODB_USER` / `MONGODB_PASSWORD` | Atlas database user |
| `MONGODB_DATABASE` | Users and orders database; keep `AtlasCluster` |
| `MONGODB_DATABASE2` | Stations database; keep `Stations` |
| `MONGODB_SESSION_SECRET` | Long random string; 2+ each of uppercase, lowercase, digits and symbols, no `#` |
| `NODE_SESSION_SECRET` | Long random string |
| `EMAIL_USER` | Gmail address that sends emails |
| `EMAIL_PASSWORD` | 16-character Gmail app password |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials (optional) |
| `GOOGLE_CALLBACK_URL` | e.g. `https://your-app.onrender.com/google/callback` (defaults to localhost) |
| `GOOGLE_MAPS_API_KEY` | Google Maps JavaScript API key |
| `SEND_EMAILS_PAGE_NAME` | Secret path for the admin "send launch emails" page |

---

## Seeding the database

```bash
npm run seed                          # insert services + 6 sample Metro Vancouver stations (skips existing)
npm run seed -- --admin <username>    # make an existing user an admin
```

---

## Deploying to Render

1. **MongoDB Atlas → Network Access:** allow `0.0.0.0/0`, because Render has no fixed IP address.
2. **Render → New → Web Service:** connect this GitHub repo and use:
   - Branch: `main`
   - Runtime: Node
   - Build command: `npm install`
   - Start command: `npm start`
3. **Environment variables:** add everything from the table above except `PORT`. Set `GOOGLE_CALLBACK_URL` to your Render URL.
4. **Google Cloud Console:** add `https://<your-app>.onrender.com/google/callback` as an authorized redirect URI. If the Maps key is restricted to certain websites, add your Render domain to it.
5. Deploy. Every push to `main` redeploys the app automatically.

The app trusts Render's HTTPS proxy, and session cookies are marked secure automatically over HTTPS.

---

## Security

- Passwords are hashed with bcrypt. Emails and delivery addresses are encrypted with AES.
- Sessions are stored in MongoDB, with encrypted session data and `httpOnly`, `sameSite=lax` cookies that are secure over HTTPS.
- Every role (user, business owner, admin) is checked on the server for each protected route.
- Search input is escaped before use, so a crafted search can't freeze the server.
- Password reset codes stay on the server, expire, and limit the number of tries.
- Card CVVs are never stored. Prices and stock are always handled on the server.

---

## Team

**BBY-11**
- Coda Miles
- Parham Abdolmohammadi
- Shayan Nikpour
- Seohyeon Park
- Jason Lau

---

## Credits

- Client-side validation adapted from [COMP2537 demo code](https://github.com/greencodecomments/COMP2537_Demo_Code_5/commit/05be996aa7bb50622db9d5e23e8dfa426fc9fc87)
- Before-launch page based on [nipanimaju/coming-soon](https://github.com/nipanimaju/coming-soon)
- AI chatbot widget by [Sendbird](https://github.com/sendbird/chat-ai-widget)
- [SweetAlert2](https://sweetalert2.github.io/)
- Some code was generated with help from [ChatGPT](https://chat.openai.com/), as noted in the source comments
