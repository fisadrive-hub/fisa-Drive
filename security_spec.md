# FisaDrive Security Specification & Red Team Audit

## 1. Core Data Invariants
1. **Identity Isolation**: Every `/users/{userId}` document belongs strictly to `request.auth.uid == userId`. No user can read or mutate another learner's account or private PII profile (`/users/{userId}/private/applicant`).
2. **Master Gate on Private Profile**: `/users/{userId}/private/applicant` cannot exist or be accessed unless the parent `/users/{userId}` document exists and matches `request.auth.uid`.
3. **Booking Ownership & Creation Integrity**: A `/bookings/{bookingId}` document can only be created by a verified authenticated user (`email_verified == true`) with `userId == request.auth.uid`, `status == 'pending'`, and server timestamps (`request.time`).
4. **Atomic Slot Locking**: Creating a booking MUST atomically create the corresponding `/availability/{YYYY-MM-DD_HH-mm}` lock document in the same `writeBatch`. Cancelling a booking MUST atomically transition `status` to `'cancelled'` and delete the slot lock.
5. **Terminal State Lock**: Once a booking reaches `status == 'cancelled'`, no non-admin client can revert or alter it.
6. **Zero PII in Availability**: `/availability/{slotId}` contains strictly `{ date, time, bookingId, createdAt }` with zero learner names, emails, phones, or addresses.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Booking Create**: Calling `setDoc('/bookings/bk_1', validBooking)` with `request.auth == null`.
2. **Unverified Email Spoof**: Creating `/bookings/bk_1` when `request.auth.token.email_verified == false`.
3. **UID Impersonation**: Creating `/bookings/bk_2` with `userId: "victim_uid"` while signed in as `attacker_uid`.
4. **Self-Confirmation Bypass**: Creating `/bookings/bk_3` directly with `status: "confirmed"` instead of `"pending"`.
5. **Shadow / Ghost Field Injection**: Creating `/bookings/bk_4` with an extra field `isPaid: true` or `role: "admin"`.
6. **Oversized String DoS**: Creating `/bookings/bk_5` with a 2,000-char `notes` or `bookingId` string exceeding schema bounds.
7. **Orphan Booking Without Slot Lock**: Creating `/bookings/bk_6` without atomically writing `/availability/{date}_{hh}-{mm}` in the same batch.
8. **Slot Hijack / Double-Booking**: Attempting to overwrite an existing `/availability/{slotId}` document (`allow update: if false`).
9. **Unauthorized Slot Deletion**: Attempting to delete another applicant's `/availability/{slotId}` document.
10. **PII Blanket Read**: Attempting `getDocs(collection(db, 'bookings'))` without `where('userId', '==', auth.uid)` as a non-admin.
11. **Cross-User Profile Read**: Reading `/users/{otherUid}/private/applicant` while signed in as `attacker_uid`.
12. **Cancelled Booking Resurrection**: Attempting `updateDoc` on a `cancelled` booking to set `status: "confirmed"` as a learner.
