# Security Specification — Yusuf Architect's Monograph Firestore Rules

## 1. Data Invariants & Relationship Mapping
- **Collections Identified**:
  1. `/commissions/{commissionId}` — Client commission slips containing PII (`email`, `name`, `brief`).
  2. `/admins/{adminUid}` — Trusted studio administrator directory.
- **Master Source of Truth & Access Matrix**:
  - **Admin Identity (`isAdmin()`)**: Authenticated user with `request.auth.token.email_verified == true` AND either matching the bootstrapped studio owner email (`yusufdarwis440@gmail.com`) or having an explicit record in `/admins/$(request.auth.uid)`.
  - **`/commissions/{commissionId}`**:
    - `create`: Allowed for prospective clients (including unauthenticated visitors) ONLY if `isValidId(commissionId)`, `incoming().referenceId == commissionId`, `isValidCommission(incoming())`, `incoming().status == 'new'`, `incoming().adminNote == ''`, `incoming().createdAt == request.time`, `incoming().updatedAt == request.time`, and exact allowlisted keys (`hasAll` + `hasOnly`).
    - `get`, `list`, `delete`: Strictly restricted to `isAdmin()` (PII isolation — zero public or non-admin reads).
    - `update`: Strictly restricted to `isAdmin()` AND `isValidId(commissionId)` AND `isValidCommission(incoming())` AND immutable fields preserved (`referenceId`, `name`, `email`, `services`, `budget`, `brief`, `locale`, `createdAt`) AND `incoming().updatedAt == request.time` AND `affectedKeys().hasOnly(['status', 'adminNote', 'updatedAt'])`.
  - **`/admins/{adminUid}`**:
    - `get`: Only `isAdmin()` or self (`isSignedIn() && request.auth.uid == adminUid && request.auth.token.email_verified == true`).
    - `list`, `create`, `update`, `delete`: Denied from client SDK (`false`) to prevent privilege escalation / self-assigned admin roles.
  - **Default Catch-All**: `match /{document=**} { allow read, write: if false; }`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Ghost/Shadow Field Injection on Create**: Valid commission payload plus `{ "isApproved": true }` -> rejected by `keys().hasOnly(...)`.
2. **Pre-Escalated Status on Create**: Client submits `{ "status": "reviewed" }` or `{ "status": "archived" }` -> rejected by `incoming().status == 'new'`.
3. **Spoofed Admin Note on Create**: Client submits `{ "adminNote": "Priority VIP" }` -> rejected by `incoming().adminNote == ''`.
4. **Client-Spoofed Timestamp**: Client sends backdated `createdAt` instead of `serverTimestamp()` -> rejected by `incoming().createdAt == request.time`.
5. **Document ID Poisoning / Mismatch**: Path `/commissions/../../evil` or doc ID != `referenceId` -> rejected by `isValidId(commissionId)` and `incoming().referenceId == commissionId`.
6. **Denial-of-Wallet Oversized Brief**: `brief` > 2000 chars or `name` > 120 chars -> rejected by strict `.size()` bounds.
7. **Unbounded or Poisoned Services Array**: `services: ["uiux-cro", "evil-injected"]` or `services: []` or `services.size() > 4` -> rejected by `hasOnly(...)` + size bounds.
8. **Invalid Budget Enum**: `budget: "$1"` -> rejected by allowlist enum check.
9. **Unauthenticated PII Read (`get` / `list`)**: Visitor reads `/commissions/MN-2026-1234` -> rejected by `isAdmin()`.
10. **Email Spoofing (Unverified Email Token)**: Auth token has `email: "yusufdarwis440@gmail.com"` with `email_verified: false` -> rejected by `request.auth.token.email_verified == true`.
11. **Mutating Immutable Client Fields on Update**: Admin update tries to alter `email` or `createdAt` -> rejected by `affectedKeys().hasOnly(['status', 'adminNote', 'updatedAt'])` and immutability guards.
12. **Self-Assigned Admin Escalation**: Authenticated user attempts `setDoc('/admins/{uid}', { role: 'admin' })` -> rejected by `allow write: if false;`.
