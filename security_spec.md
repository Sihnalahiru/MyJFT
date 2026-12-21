# MyJFT Cloud Sync — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. All cloud data lives exclusively under `/users/{userId}/private/profile` and `/users/{userId}/studyState/main`.
2. Only the authenticated owner (`request.auth.uid == userId`) with a verified email (`request.auth.token.email_verified == true`) can create, update, or delete their documents.
3. No unauthenticated or cross-user read (`get` or `list`) is permitted on any document.
4. `ownerId` and `createdAt` are immutable once written; `createdAt` and `updatedAt` must equal `request.time`.
5. No shadow/ghost keys may be injected on `create` or `update`.
6. Every string, map, and list field enforces explicit type and size bounds (`learnedKanji <= 500`, `reviewKanji <= 500`, `kanaMastered <= 200`, `vocabMastered <= 2000`, `mockExams <= 25`, `answeredMap <= 900`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read** of `/users/alice/studyState/main`.
2. **Cross-user read** where Bob (`uid: bob`) attempts `get` on `/users/alice/private/profile`.
3. **Cross-user write** where Bob attempts `update` on `/users/alice/studyState/main`.
4. **Unverified email write** where `email_verified: false` attempts `create` on `/users/alice/private/profile`.
5. **Identity spoofing** where Alice creates `/users/alice/studyState/main` with `ownerId: "bob"`.
6. **Shadow field injection** on `create` adding `"isAdmin": true` to `/users/alice/private/profile`.
7. **Shadow field update** on `update` adding `"role": "superadmin"` to `/users/alice/studyState/main`.
8. **Immutable field tampering** on `update` changing `ownerId` or `createdAt` on `/users/alice/studyState/main`.
9. **Client timestamp forgery** creating profile with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
10. **ID poisoning** attempting to write to `/users/alice$bad!id/private/profile` failing `isValidId`.
11. **Value poisoning** updating `learnedKanji` with a string `"not-a-list"` or an array with >500 items.
12. **PII collection list scrape** attempting `list` on `/users/alice/private`.

## 3. Manual Red-Team Verification Plan
- Lint `DRAFT_firestore.rules` with `@firebase/eslint-plugin-security-rules` until zero errors remain.
- Review each of the 12 attack vectors above against every `allow` block before promoting to `firestore.rules`.
- Run `DeployRules` RPC once `firestore.rules` passes ESLint cleanly.
