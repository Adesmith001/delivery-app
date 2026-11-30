# Delivery platform roadmap

Three independent repositories share one Supabase backend.

- delivery-app is the customer Expo application in e-commerce-store-app.
- delivery-rider is a separate Expo application in the sibling delivery-rider folder.
- delivery-admin contains the React dashboard, Supabase migrations, functions, and API contracts.

## Milestones

1. Publish and verify the customer demo baseline with CI.
2. Establish independent applications, Supabase schema, authentication, and permissions.
3. Connect customer catalog, addresses, authoritative quotes, and dashboard inventory CRUD.
4. Complete cash orders through preparation, rider pickup, delivery PIN, and reconciliation.
5. Integrate Bachs hosted checkout, signed webhooks, reservation expiry, payment exceptions, and refunds.
6. Add rider GPS, customer tracking, dashboard maps, and push notifications.
7. Enable proximity dispatch with 60-second offers, atomic acceptance, and manual override.
8. Verify the pilot, deployment, recovery, and independent mobile releases.

## Payment rules

Use integer kobo internally and decimal NGN strings at the Bachs boundary. Payment success comes from signed, deduplicated backend events. Reserve stock for 15 minutes. Late payments enter resolution rather than starting fulfillment. Track asynchronous refunds and manual reimbursement when the payment method cannot be refunded through Bachs.

## Delivery rules

One company, one pickup, Lekki Phase 1 and Victoria Island to start. Server controls price, stock, order state, role permissions, and assignment. Riders handle one active job. Staff can intervene in dispatch. Stop customer location access when delivery ends.

## Delivery workflow

Use codex/NN-description branches and one PR per affected repository per chunk. Run lint, typecheck and relevant tests before pushing each chunk. Document related PRs and deploy compatible backend changes before clients. Credentials, physical-device checks, Bachs sandbox integration and production rollout must be verified explicitly. Local automated checks alone do not establish production acceptance.
