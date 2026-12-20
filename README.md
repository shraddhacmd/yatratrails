# YatraTrails – Travel & Tour Booking Website

YatraTrails is a front-end travel booking portal for Indian destinations, built with HTML, CSS, Bootstrap 5 and vanilla JavaScript. It has no backend: accounts, bookings and wishlists are saved in the browser's `localStorage`. Everything is demo content, and no real payments are taken.

## Features
- **User accounts:** Sign up and log in, with the session saved so you stay logged in. The navbar shows "Hi, <name>" with My Bookings, My Wishlist and Logout.
- **Guest restriction:** Guests who try to book a trip or save a favourite are asked to log in first.
- **Discover trips:** Home page with destination and month search, popular destinations, special offers and customer reviews.
- **Filter and sort:** Filter packages by category, budget slider, city search and travel month, and sort by price or rating.
- **Trip details:** Photo gallery, hotel rating, inclusions and exclusions, day-by-day itinerary and reviews.
- **Wishlist:** Save trips with the heart icon and view them in one place.
- **Live booking price:** The total updates as you change the date, adults, children (half price), extras (flights, private cab, meal plan) and promo code, with 5% GST included.
- **Validation and receipt:** Blocks past dates and invalid phone numbers, then shows a confirmation with a unique Booking ID.
- **My Bookings:** Booking history with status, plus cancellation with a refund calculation.
- **Inquiry form:** Custom trip requests and questions get an instant reference number.

## Tech stack
HTML5 · CSS3 · Bootstrap 5.3 · Bootstrap Icons · JavaScript (ES6) · localStorage

## Project structure
```
yatratrails/
├── index.html
├── css/style.css
└── js/
    ├── data.js     (trips, reviews, extras, promo codes)
    ├── scenes.js   (SVG destination illustrations)
    └── app.js      (routing, auth, filters, booking, bookings, wishlist)
```

## How to run
Open `index.html` in a browser. An internet connection is needed to load Bootstrap, the icons and the fonts.

**Demo login:** `rahul@example.com` / `Rahul@123`
**Promo codes:** `WELCOME10` (10% off), `FAMILY5` (5% off)

## Note
Passwords are stored with a simple demo hash, not real encryption. A production site would handle authentication and payments on a secure server.
