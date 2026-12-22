# LA Fitness app redesign

Expo SDK 58, React Native. Not affiliated with LA Fitness.

    npm install
    npx expo start -c     # then scan the code with Expo Go, or press i / a

Everything used here is built in to Expo Go, so no custom build is needed to try it.

- `App.js`: fonts, header, tabs, page changes, Android back button.
- `native/screens.js`: every screen and the route table.
- `native/splash.js`: opening logo animation (Reanimated).
- `native/auth.js`: log in, sign up, connecting Apple or Google. A demo: nothing is sent and no password is collected.
- `native/ui.js`: shared pieces (buttons, sheet, toast, photo fades, grids, QR code).
- `native/store.js`: saved data (AsyncStorage). `lastClubId()` picks the club for Check in: the newest visit, or the home club if there are none.
- `native/data.js`: clubs, classes, prices and sample data. Replace with API calls. Add a club's photo to `STOREFRONTS`.
- `native/files.js`: PDF invoices and club photos. Every PDF is marked as a sample.
- `src/assets`: photos and logo used by the app. The rest of `src`, `index.html` and `vite.config.js` are the original web version, kept for reference. The phone app doesn't load them.

"Open my card when I'm near a club" only saves the choice; it needs location access to work.

Photos are free-licensed stock, cropped and color-graded, not LA Fitness photos: Vitaly Gariev, Geert Pieters and eedgar ivann (Unsplash), SHVETS production (Pexels), Mike Mozart (Flickr, CC BY 2.0, `clubs/example.jpg`, keep this credit). `clubs/lenox.jpg` was supplied by Landon Murray; confirm who took it before using it publicly.
