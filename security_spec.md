# Security Specification - BITHUTNFT MLM

## Data Invariants
- A user cannot change their own `walletBalance` or `totalEarnings` directly without a valid transaction.
- MLM fields (`leftId`, `rightId`, `leftPoints`, `rightPoints`, etc.) are critical and should only be updated through specific patterns.
- Transactions are immutable once created.
- A user must have a valid `sponsorId` (except for the root user).

## The Dirty Dozen Payloads (Attack Vectors)
1. **Self-Reward**: User Tries to set their own `walletBalance` to 1,000,000.
2. **Identity Spoofing**: User A tries to change User B's `sponsorId`.
3. **Ghost Referral**: User A tries to set themselves as the `leftId` of a high-value user without permission.
4. **Volume Poisoning**: User A tries to add 1,000,000 `leftPoints` to their own account.
5. **Transaction Piggyback**: User A tries to create a `referral_bonus` transaction pointing to their own account but claiming it came from a random user.
6. **Balance Drain**: User A tries to REDUCE User B's `walletBalance`.
7. **KYC Bypass**: User A sets `isVerified` to true on their own profile.
8. **Rank Escalation**: User A sets `vipLevel` to 6.
9. **Timestamp Manipulation**: User A creates a transaction with a `createdAt` in the future.
10. **ID Poisoning**: User A tries to create a user with a document ID that is a 1MB string.
11. **Relational Sync Break**: User A creates a transaction without an associated volume update.
12. **Status Hijack**: User A tries to mark a 'pending' transaction as 'completed' without admin rights.

## Test Runner (Logic Verification)
The `firestore.rules` will be tested against these vectors using the emulator or manual validation logic.
