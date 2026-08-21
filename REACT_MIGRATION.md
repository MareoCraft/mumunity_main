# Mumunity Project Analysis and React Migration

## Original Project Structure (Static)
- `index.html`: main anonymous feed app UI (modals, forms, feed container).
- `main.html`: product/pitch website.
- `assets/css/styles.css`: complete feed/panel styling.
- `assets/js/app.js`: app logic (Firebase realtime sync, auth, OTP flow, post limits, likes, notifications, modals).
- `assets/img/*`: posters and background media.

## Original Logic Observed
- Realtime feed and notifications via Firebase Realtime Database.
- User profiles via Firestore collection `Mumunity`.
- Client-side signup/login with salted SHA-256 hashing.
- OTP verification integration with MSG91 widget.
- Daily post limit + midnight cleanup job.
- Blocked-user handling and live profile sync.
- LocalStorage for auth session and liked-post cache.

## React App Structure (New)
- `src/pages/HomePage.jsx`: feed app container with business flow and state orchestration.
- `src/pages/ProductPage.jsx`: converted `main.html` as routed React page (`/about`).
- `src/components/feed/*`: header, hero, post list, post card.
- `src/components/panels/*`: auth, post, notifications, change-password modals.
- `src/components/common/*`: reusable modal and status components.
- `src/models/*`: user/post/notification normalization + model helpers.
- `src/services/*`: Firebase, auth, posts, notifications, app settings, OTP services.
- `src/utils/*`: phone/date/crypto/storage/text helper functions.
- `src/config/appConfig.js`: app constants and env-aware config.
- `src/styles/feed.css` + `src/styles/product.css`: route-specific styles.

## Result
- Full React app with routing, reusable components, model/service separation, and retained behavior from the static implementation.
