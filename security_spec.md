# Security Specifications & Dirty Dozen Payloads

This specification outlines the data validation invariants and the "Dirty Dozen" malicious validation payloads to secure the agricultural snakebite emergency portal.

## 1. Data Invariants

* **Identity Constraint**: An emergency ticket must only be created by an authenticated user whose `userId` field exactly matches their authenticated `request.auth.uid`.
* **Immutability Constraint**: Once created, the `userId` and `createdAt` fields on an emergency document must be completely immutable.
* **Clinic/Hospital Safety**: General users have read-only access to clinic coordinates and antivenom stocks. No client-side write/update is allowed on clinic or hospital records; modifications are restricted to verified admins or systems.
* **Temporal Integrity**: The fields `createdAt` and `updatedAt` are strictly bounded by `request.time`.
* **ID Character Hardening**: Crucial document IDs must only consist of alphanumeric characters or hyphens to prevent resource-poisoning injection attacks.

---

## 2. The "Dirty Dozen" Payloads (Malicious Operations)

Here are the 12 specific payloads representing unauthorized, structural, or privileged modifications that the `firestore.rules` must reject.

### 1. The Impersonator Create
* **Scenario**: Attempting to create an emergency ticket for an arbitrary victim.
* **Payload**: `userId: "malicious_user_123"`, but signed in as `victim_user_999`.
* **Expectation**: `PERMISSION_DENIED` (auth.uid check).

### 2. The Zombie Update (Privilege Escalation)
* **Scenario**: Victim tries to self-escalate role/permissions in emergencies.
* **Payload**: Update `role: "admin"` or `isAdmin: true` on user or emergency document.
* **Expectation**: `PERMISSION_DENIED`.

### 3. The Shadow Field Injection
* **Scenario**: Trying to write undocumented fields on create to crash parsing/bypass limits.
* **Payload**: Creating an emergency with `extra_ghost_field_secret: "hack"`.
* **Expectation**: `PERMISSION_DENIED` (hasOnly keys constraint).

### 4. Backdated Rescue (Timestamp Spoofing)
* **Scenario**: Setting `createdAt` to a historical or future timestamp rather than server time to mess with response statistics.
* **Payload**: `createdAt: timestamp("2010-01-01T00:00:00Z")`.
* **Expectation**: `PERMISSION_DENIED` (server timestamp enforcement).

### 5. Poison Clinician (Malicious Antivenom Manipulation)
* **Scenario**: A random farmer attempts to update regional antivenom stock or diminish it.
* **Payload**: `update /hospitals/clinic_alpha` with `antivenomStock: { "Russell's Viper": 0 }`.
* **Expectation**: `PERMISSION_DENIED`.

### 6. The Orphaned Write
* **Scenario**: Farmer triggers SOS without a valid, registered account identifier.
* **Payload**: `userId: null` or empty string.
* **Expectation**: `PERMISSION_DENIED`.

### 7. The Giant ID attack (Denial of Wallet)
* **Scenario**: Making a document ID that is a 1MB string to swell indexing databases.
* **Payload**: `create /emergencies/very_very_long_repeating_extremely_large_string_here_spanning_1MB`.
* **Expectation**: `PERMISSION_DENIED` (size check on IDs).

### 8. Value Poisoning (Invalid type updates)
* **Scenario**: Changing severity rank to an arbitrary string.
* **Payload**: `severity: "APOCALYPSE_GRADE"`.
* **Expectation**: `PERMISSION_DENIED`.

### 9. State Shortcutting (Status Hopping)
* **Scenario**: Skipping intermediate milestones without emergency progress.
* **Payload**: Status leaps directly to `resolved` from `active_alert` without proper tracking fields updated.
* **Expectation**: `PERMISSION_DENIED` (if action-based schemas are violated).

### 10. Blanket Profile Scrape
* **Scenario**: Adversary attempts to query all active farmer emergencies without filtering by owner.
* **Payload**: `getDocs(query(collection("emergencies")))` (without `where("userId", "==", uid)`).
* **Expectation**: `PERMISSION_DENIED` (secure query enforcer check).

### 11. Spoof Family ID Tracking
* **Scenario**: Accessing tracking with unverified spoofed email claims.
* **Payload**: Querying an private emergency document that does not belong to the user's logged-in profile.
* **Expectation**: `PERMISSION_DENIED`.

### 12. Transport Cancellation Hijack
* **Scenario**: Farmer tries to overwrite or cancel active hospital-assigned ambulance fleets without authorization.
* **Payload**: Overwriting `assignedTransport` on a ticket they don't own.
* **Expectation**: `PERMISSION_DENIED`.

---

## 3. The Test Runner Reference

A reference simulation file would execute the rules against a local Firestore Emulator:

```ts
// firestore.rules.test.ts
import { assertFails, assertSucceeds, initializeTestApp } from '@firebase/rules-unit-testing';

describe("Snakebite App Security Rules", () => {
  it("forbids an impersonator from creating emergencies", async () => {
    const db = initializeTestApp({ projectId: "snakebite-alert", auth: { uid: "victim" } }).firestore();
    const ref = db.collection("emergencies").doc("ticket_1");
    await assertFails(ref.set({
      id: "ticket_1",
      userId: "attacker",
      farmerName: "Amir",
      status: "active_alert",
      createdAt: new Date(),
      updatedAt: new Date()
    }));
  });
});
```
