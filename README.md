# Store - demo

A React Native and Expo Router iPhone sales demo for a restaurant and supermarket. Local orders combine both departments in one delivery. All prices, customer details, payments and fulfillment are sample data.

## Run on your iPhone

1. Install dependencies with `npm install` in this directory.
2. Install Expo Go on the iPhone. This project currently uses Expo SDK 58. The Expo Go build must support SDK 58. Check the version before opening the app. Expo documentation currently describes TestFlight distribution through `npx eas-cli@latest go` for newer iOS SDKs. That route requires an Apple Developer Program account. See https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/ for the current options. If your installed Expo Go supports another SDK, align this project and its Expo-managed packages before launching.
3. Sign into the same Expo account in Expo Go and the CLI using `npx expo login`.
4. Connect Windows and iPhone to the same Wi-Fi. Run `npm start` and scan the terminal QR code with the iPhone camera.
5. If the local network prevents connection, run `npx expo start --tunnel` and scan the new QR code. Expo may request installation of its tunnel helper.

Windows can serve the JavaScript app to a physical iPhone. Building a standalone iOS binary requires Apple signing credentials and a cloud build or a Mac. A successful bundle export verifies compilation. Physical device launch, keyboard layout and screen recording still require an iPhone.

## Recording cues

Enable Do Not Disturb and start iPhone screen recording. Reset the demo from Orders before each take.

- 0–10 seconds. Show Home, the delivery area, Restaurant and Supermarket.
- 10–25 seconds. Open Restaurant, choose Jollof Rice & Grilled Chicken, leave extras unchecked, and add one for ₦5,500.
- 25–35 seconds. Open Supermarket and quick-add Plantain Chips for ₦1,000.
- 35–45 seconds. Open Basket and show both departments, ₦6,500 subtotal, ₦1,200 delivery and ₦7,700 total.
- 45–55 seconds. Continue to checkout, choose Use sample details and place the demo order.
- 55–90 seconds. Show the receipt and delivery timeline. Status reaches Delivered 40 seconds after placing the order. Pause on the final state, then stop recording.

The receipt identifies payment and delivery as simulated. No real order is sent to staff. Delivery areas are Lekki Phase 1 and Victoria Island. Outside delivery area is provided to demonstrate the checkout safeguard.

## Checks

Run `npm run typecheck`, `node tests/catalog.cjs`, and `npx expo export --platform ios`.

On the phone, verify search, category filters, an unavailable item, meal extras, removal and quantity editing. Verify unsupported delivery area blocks checkout, incomplete details show feedback, repeated order taps create one receipt, reopening preserves orders and timeline progress, and Reset demo clears the basket and orders. The app stores one snapshot in AsyncStorage, queues writes, and only shows the receipt after the order save succeeds.

## Change the demo

Edit the business name in `app.json` and the wordmark in `components/AppShell.tsx`. Edit products, prices in integer kobo, delivery fee and sample areas in `lib/catalog.ts`. Replace bundled images under `assets/catalog`. Shared colors, typography and spacing live in `lib/theme.ts`. Reusable UI lives in `components/`, screens in `screens/`, and route entries in `src/app/`.

Production work includes staff order intake, server-side stock and price validation, payment verification, delivery operations and account access. Local persistence serves one device.

## Redesign and verification

The white, evergreen, mint and yellow design uses category discovery, food-led menu rows, product sheets and editable selections. Reference research included Glovo's modular discovery update at https://about.glovoapp.com/press/glovo-redesigns-app-for-personalized-experience/ and Swoop's browsing, checkout and delivery flows at https://swoop.com.ng/ alongside the supplied screenshots.

Start the browser test server with `npx expo start --web --port 8096`, then run `npm run test:demo`. This checks search, unavailable items, basket edits, address restrictions, duplicate submission, the demo total, saved receipts, delivery timing and reset. Run `npx expo lint` and `node tests/source-size.cjs` as well. Every application source and test file is capped at 200 lines. Generated dependency lockfiles and build artifacts are excluded from this source-code limit.

## Connected customer app

Copy .env.example to .env and set the shared Supabase URL and public anonymous key. With configured credentials, the root screen uses Supabase authentication. The sample shop is available through Explore demo shop or EXPO_PUBLIC_DEMO_MODE=true. Native sessions use SecureStore. Backend schema and setup belong to the separate delivery-admin repository.

The customer app uses the delivery-customer Expo slug and com.adesmith.delivery.customer identifiers. Link this folder to its own Expo project using npx eas-cli@latest init before cloud builds. Development, preview and production profiles are in eas.json. Set a real Expo project ID before push-token registration. Provider secrets belong to backend functions.

