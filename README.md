# LA Fitness app redesign (unofficial concept)

Expo + React Native. Not affiliated with LA Fitness.

    npm install
    npm start        # open the Expo developer menu
    npm run ios      # start the iOS simulator

When Expo starts, press `i` to open the app in Xcode 27's Device Hub, or scan the QR code with Expo Go on a physical iPhone. Expo SDK 58 is required for Xcode 27 because Xcode replaced the old standalone Simulator app with Device Hub. The native entrypoint is `App.js`; the previous Vite source remains in `src/` as a reference during the migration.

- `src/data.js`: clubs, services, classes and sample data. Replace with API calls.
- `src/store.js`: app state, saved in localStorage. `lastClubId()` picks the club for Check in: the newest visit, or the home club if there are no visits.
- `src/screens.jsx`: every screen and the route table. `src/App.jsx`: header, tabs, routing.
- `src/auth.jsx`: opening logo animation and the log in / sign up screens. It is a demo: nothing is sent anywhere and no password is collected. Connect a real provider in `signIn` and `signUp` (`src/store.js`). Before launch, swap the Apple and Google buttons for the ones their sign-in guidelines require.
- `src/linking.jsx`: Apple and Google marks and the shared bottom sheet. Existing members connect either one at login or in Account; `link` and `unlink` in `src/store.js` record it. A real version must verify the member (one-time code) before linking.
- `src/invoice.js`: builds the invoice PDF in the browser with jsPDF and saves it. Set the plan name, price and billing day in `PLAN` (`src/data.js`). Every PDF is marked as a sample.
- `src/assets/clubs/`: storefront photos. Name a file after a club id in `src/data.js` (`lenox.jpg`, `midtown.jpg`) and Home uses it when that was the last club visited. Clubs without one show `example.jpg`, labeled as an example. Photos can also be added in the app under Settings, Club photos.
- `src/art.jsx`: illustrations and icons. `src/styles.css`: colors and layout.

QR codes are samples. "Open my card when I'm near a club" only saves the choice; a real version needs native location access.

Photos in `src/assets` are real, free-licensed stock, cropped and color-graded. They are not LA Fitness photos.

- `training.jpg`: Vitaly Gariev, https://unsplash.com/photos/woman-lifting-weights-with-trainer-watching-rD0poLlu57M
- `courts.jpg`: SHVETS production, https://www.pexels.com/photo/a-woman-playing-tennis-8007134/
- `pickleball.jpg`: eedgar ivann, https://unsplash.com/photos/man-playing-pickleball-on-a-court-tn98VMfWXEs
- `tile-classes.jpg`: Geert Pieters, https://unsplash.com/photos/group-of-people-in-gym-while-exercising-3RnkZpDqsEI
- `tile-studio.jpg`: Vitaly Gariev, https://unsplash.com/photos/woman-exercising-with-battle-ropes-in-gym-0dUkfS8KOxg
- `tile-training.jpg` and `tile-pickleball.jpg`: tighter crops of the photos above
- `guest.jpg`: Vitaly Gariev, https://unsplash.com/photos/man-and-woman-exercising-with-battle-ropes-Y3LhJWNjv0M
- `clubs/example.jpg`: Mike Mozart (JeepersMedia), CC BY 2.0, https://www.flickr.com/photos/39160147@N03/14063007833, cropped and color-graded. Keep this credit. It is not one of the nine clubs in the app.
- `clubs/lenox.jpg`: supplied by Landon Murray, cropped and color-graded. Confirm who took it before using it publicly.
- `welcome.jpg`: another crop of the Geert Pieters class photo above
