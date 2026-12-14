# Security Specification — SIPM-QA Al-Andalus Firestore Rules

## 1. Data Invariants
1. `portalConfig/main` can ONLY be created or updated by a verified Admin (`stafsdm.alandalus@gmail.com` with `email_verified == true`, or a verified user whose UID exists in `/admins/{uid}`).
2. Regular Users (and unauthenticated clients) can ONLY `get` the single document `/portalConfig/main` (which stores no PII — only the shared GAS URL and school parameters) and are blocked from `list`, `create`, `update`, or `delete`.
3. Every write to `/portalConfig/main` must include exact required keys (`gasUrl`, `totalSantriAktif`, `logoUrl`, `tahunPelajaranDefault`, `namaUnitDefault`, `updatedByUid`, `updatedAt`) with optional `userAllowedViews` strictly validated as a bounded list (1–19 items) of allowlisted view keys, validate `updatedByUid == request.auth.uid`, enforce `updatedAt == request.time`, and enforce the `script.google.com` / `script.googleusercontent.com` HTTPS pattern on `gasUrl`.
4. `/admins/{adminId}` can ONLY be listed, created, or deleted by an existing Admin (and users may `get` only their own `/admins/{request.auth.uid}` doc to verify their own role), preventing self-escalation.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/portalConfig/main`.
2. Non-admin verified user updating `/portalConfig/main`.
3. Admin with `email_verified == false` attempting to update `/portalConfig/main` (email spoofing test).
4. Shadow update adding an undocumented field (e.g., `isPublic: true`) to `/portalConfig/main`.
5. `gasUrl` injection using `javascript:alert(1)` or `https://evil.example.com/exec`.
6. `gasUrl` exceeding 500 characters (resource poisoning).
7. Forged `updatedByUid` not equal to `request.auth.uid`.
8. Client-forged `updatedAt` timestamp not equal to `request.time`.
9. Non-admin user creating `/admins/{ownUid}` (self-assigned role escalation).
10. Non-admin user listing `/admins` collection.
11. Deleting `/portalConfig/main` (even by Admin).
12. Listing `/portalConfig` collection (`allow list: if false`).
