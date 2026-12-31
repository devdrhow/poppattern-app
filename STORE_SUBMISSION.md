# Store submission — remaining steps

This project is configured for later App Store and Google Play submission. Nothing has been submitted.

Bundle ID / application ID: `com.poppattern.app`

## Before you start

1. Create an Apple Developer account ($99/year) at [developer.apple.com](https://developer.apple.com).
2. Create a Google Play Console account ($25 one-time) at [play.google.com/console](https://play.google.com/console).
3. Create a free Expo account at [expo.dev](https://expo.dev) and install EAS CLI: `npm install -g eas-cli`.
4. From this repo: `eas login`, then `eas init` if the project is not already linked.

## iOS (App Store)

1. In Apple Developer, register the App ID `com.poppattern.app`.
2. In App Store Connect, create the app record named poppattern.
3. Build: `eas build --platform ios --profile production`.
4. Submit: `eas submit --platform ios --profile production`.
5. In App Store Connect, complete the listing:
   - screenshots for iPhone (and iPad if you keep tablet support)
   - description that poppattern is free information, not a housing recommendation
   - privacy policy URL
   - age rating
   - camera and location purpose strings already in `app.json`:
     - Camera: “Use your camera to place city stats on the street you're looking at.”
     - Location: “Use your location to know which city and block you're on, only while using Street AR.”
6. This first version does not turn on the camera or location. If a later build requests those permissions, keep the same copy and only ask while Street AR is open.
7. Submit for review. Do not submit until the Apple Developer membership is active.

## Android (Google Play)

1. In Play Console, create the app poppattern with package `com.poppattern.app`.
2. Build an app bundle: `eas build --platform android --profile production`.
3. Create an internal testing track first, then production.
4. Submit: `eas submit --platform android --profile production`.
5. Complete the store listing, content rating, Data safety form, and privacy policy.
6. Camera and location permissions are declared for the later Street AR feature. Data safety should say location is not collected in this first version.
7. Roll out only after Play Console review.

## What is already done

- App name, slug, icons, splash, and dark navy branding
- iOS bundle identifier and Android package
- Camera and location usage strings
- EAS development, preview, and production profiles
- No store listing, signing credentials, or submission has been created
