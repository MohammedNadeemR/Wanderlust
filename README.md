# 🌍 Wanderlust

A full-stack Airbnb-inspired vacation rental listing web application built with Node.js, Express, and MongoDB. Users can browse, create, and review property listings, view locations on interactive maps, upload images, and save their favorite stays.

## 📸 Screenshots

| Home Page | Listing Details |
|:-:|:-:|
| ![Home Page](https://github.com/user-attachments/assets/7d4ddaad-1b91-45da-bcc4-c3988fa39439) | ![Listing Details](https://github.com/user-attachments/assets/d57ac71a-52f7-46ef-86ed-05e10c376ff0) |

| Create / Edit Listing | Map & Reviews |
|:-:|:-:|
| ![Create Listing](https://github.com/user-attachments/assets/d0d84b51-1955-4844-9cd3-c12fa333ee0a) | ![Map and Reviews](https://github.com/user-attachments/assets/082b0553-6b77-49fd-8029-1940aaae85fb) |

## ✨ Features

- **User Authentication** — Sign up, log in, and log out with secure session-based auth (Passport.js)
- **Listing Management** — Create, read, update, and delete property listings with image uploads
- **Reviews & Ratings** — Leave 1–5 star reviews on any listing
- **Interactive Maps** — View listings on a cluster map (index page) and individual maps (detail page) powered by Mapbox
- **Image Uploads** — Upload listing images directly to Cloudinary (JPEG/PNG/JPG)
- **Category Filtering** — Filter listings by category (Trending, Mountains, Castles, Rooms, Boats, and more)
- **Search & Sort** — Search by title, location, or country; filter by price range; sort by price or newest
- **Favorites** — Save and unsave listings to a personal favorites page
- **Authorization** — Users can only edit/delete their own listings and reviews
- **Responsive Design** — Modular CSS with a clean, modern UI

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Runtime** | Node.js |
| **Framework** | Express.js |
| **Database** | MongoDB + Mongoose |
| **Templating** | EJS + ejs-mate |
| **Authentication** | Passport.js (local strategy) |
| **Session Store** | express-session + connect-mongo |
| **Validation** | Joi |
| **Image Hosting** | Cloudinary + Multer |
| **Maps & Geocoding** | Mapbox GL JS + @mapbox/mapbox-sdk |
| **Styling** | CSS (modular) + Font Awesome icons |

## 📁 Project Structure

```
Wanderlust/
├── app.js                 # Express server entry point
├── middleware.js           # Auth & validation middleware
├── schema.js              # Joi validation schemas
├── cloudConfig.js         # Cloudinary & Multer configuration
├── models/
│   ├── user.js            # User schema (passport-local-mongoose)
│   ├── listing.js         # Listing schema with cascade delete
│   └── review.js          # Review schema
├── routes/
│   ├── user.js            # Auth & favorites routes
│   ├── listing.js         # Listing CRUD routes
│   └── reviews.js         # Review routes
├── controllers/
│   ├── users.js           # Auth logic
│   ├── listings.js        # Listing logic (geocoding, filtering, search)
│   └── reviews.js         # Review logic
├── views/
│   ├── layouts/           # Boilerplate layout
│   ├── includes/          # Navbar, footer, flash messages
│   ├── listings/          # Index, show, new, edit templates
│   ├── users/             # Signup, login, favorites templates
│   └── error.ejs          # Error page
├── public/
│   ├── css/               # Modular stylesheets
│   └── js/                # Client-side scripts (maps, etc.)
├── utils/
│   ├── ExpressError.js    # Custom error class
│   └── wrapAsync.js       # Async error wrapper
├── init/
│   ├── index.js           # Database seeding script
│   └── data.js            # Sample listing data
└── package.json
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas)
- [Cloudinary](https://cloudinary.com/) account (for image uploads)
- [Mapbox](https://www.mapbox.com/) account (for maps and geocoding)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/MohammedNadeemR/Wanderlust.git
   cd Wanderlust
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Create a `.env` file** in the project root with the following variables:

   ```env
   ATLASDB_URL=<your-mongodb-connection-string>
   SECRET=<your-session-secret>

   CLOUD_NAME=<your-cloudinary-cloud-name>
   CLOUD_API_KEY=<your-cloudinary-api-key>
   CLOUD_API_SECRET=<your-cloudinary-api-secret>

   MAP_TOKEN=<your-mapbox-access-token>
   ```

   > For local development without Atlas, the app falls back to `mongodb://127.0.0.1:27017/wanderlust`.

4. **(Optional) Seed the database** with sample listings:

   ```bash
   node init/index.js
   ```

5. **Start the server**

   ```bash
   node app.js
   ```

6. Open your browser and visit **http://localhost:8080**

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to open an issue or submit a pull request.

## 📝 License

This project is open source and available for personal and educational use.
