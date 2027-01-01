# Changelog

## Product codes

### feat
- `controls/plan-groups` page: create, order, edit and delete product codes; linked from Data controls.

## SalmonSub data biller

- SalmonSub plans can be picked when adding or editing a data plan (`views/app/controls/data`, provider action, reducer). Deploy the backend first.

## Manual top up / debit: sheet, drawer and confirmation

- The modal is now a bottom sheet (mobile) or right-hand drawer (large screens). This also applies to credit and debit from Users and Manage wallet.
- New confirmation step showing the formatted amount and recipient. It must be ticked before anything is sent, then the PIN step follows.
- The amount field shows commas while typing (also in Transfer).
- The manual history reloads after a successful top up; the panel cannot be closed while sending.
- New `features/ManualFunding/`.

## Wallet top up / debit / transfer form

- Fixed the `<form> cannot contain a nested <form>` and hydration errors: `WalletForm` now renders a `div`; the modal that uses it owns the `form`.
- The Top up / Debit button is now a submit button, so Enter works and there is one submit path.
- Fixed the uncontrolled-input warning on the Remark field (`views/app/wallets/manual.jsx`).

## GSUBZ (admin)

- Biller Control: GSUBZ setup hint, webhook URL to copy and wallet balance. Inventory shows the balance when a `gsubz` biller exists.
- Data Control: GSUBZ plans load and can be picked like the other billers' plans.
- New Social media screen (Controls, super admin only): turn the product on or off, manage services and prices, see the GSUBZ balance.
- Transactions list shows social media orders.

## FireData biller support (admin)

- Biller Control: FireData setup hint (username in "Auth email", password in "Auth password", or a ready token in the API key field) and the FireData webhook URL to copy into FireData's dashboard. The "Second API key" is the webhook secret and is part of the URL.
- Data Control (`controls/data/index.jsx`, `[id].jsx`): FireData plans load and can be picked like the other billers' plans.
- Inventory: FireData wallet balance card.
- Provider state (`Data/Actions`, `Data/Reducer`, `Data/Context.js`): `GET_FIREDATA` / `GET_BILLER_FIREDATA`, `firedataReducer`, `firedata` slice.
- New `features/Biller/FiredataInfo.jsx`.

## Data and education: reseller / API price is now editable for everyone

- The API price input, column header and cell on the data plans list, the data plan page and the education page were only shown
  when `REACT_APP_NAME` was "Kemtech Enterprises", so the superadmin could not set an API price. They are now always shown and
  labelled **Reseller / API price**: this is the price resellers pay in the app and through the API.
- The older **Reseller price** field stays and is labelled as the fallback used only when the API price is empty.

## v2.0.4 - Users: manage-user sheet/drawer + filtered export

### Manage user dialog -> sheet (mobile) / drawer (large screens)
- New `components/ui/ResponsivePanel.jsx`: one panel, layout switched by CSS only (no JS breakpoint, no re-render on
  resize). Below 992px it is a bottom sheet (grabber, drag down to close); from 992px it is a right-hand drawer.
  Closes on Esc, backdrop click or the X; reuses the ref-counted `useBodyScrollLock`. Glass styling (`styles/admin.css`).
  Reusable for any other dialog that should behave this way.
- New `features/Users/ManageUserPanel.jsx`: user summary card (avatar, name, phone, balance, active/disabled badge) and
  the actions grouped into View / Engage / Money / Account, with icons and a red Delete. Same actions and same
  visibility rules as before (no Switch for admins, CG wallet only for reseller/standalone, Teetop activity links).
- `features/Users/constants.js` now owns the action list. The 12-branch nested ternary in `AdminDetails` is replaced by a
  small `onManageAction(key)` map. The panel is mounted before the sub-dialogs (bonus, credit, debit, disable, ...), so
  they open on top of it and "back" returns to it.

### Export users with filters
- The old one-click "Download Excel" is now **Export users**, opening `features/Users/ExportUsersPanel.jsx`:
  - Columns: Name, Email, Phone number (default) + Wallet ID, Balance, Registered on (optional).
  - Balance: Any / Exactly / Above / Below / Between (strict > and <; Between is inclusive). Compared in kobo so 36.05 matches.
  - Registered between two dates (inclusive, admin's local time). Account status: All / Active / Suspended.
  - Format: Excel or CSV (UTF-8 BOM; hint about Excel dropping the leading 0 when opening a CSV directly).
  - Live "N of M users match" count; Download is disabled until the filter is complete and at least one user and one
    column are selected. Reset button.
- New `features/Users/exportUtils.js` (pure `filterUsers`, `buildExport`, `downloadCsv`) and
  `hooks/useUserExportData.js`. The user list is fetched only when the panel opens (same `getUsersForExport` call as
  before), and only for the privilege of the page you are on.
- **No backend change needed**: `/manage-users/all-users?nocgbalance` already returns `wallet.available`, `createdAt`
  and `status`; filtering runs in the browser on that list.

## v2.0.3 - Chrisub biller: webhook URL on the biller form

- New `features/Biller/ChrisubWebhookInfo.jsx` (+ `constants.js`): opening the Chrisub biller (Biller Control -> edit)
  now shows a read-only, copy-ready webhook URL (`<backend>/api/v1/transactions/manage-chrisub-webhook`), built from the
  same base URL the admin already uses. Paste it into Chrisub's dashboard. Pairs with the `durable-backend` Chrisub
  idempotency / webhook fix (see its CHANGELOG).

## v2.0.2 - Slider delete no longer strands a ghost row

- `Data/Actions/NotificationAction.js` (`manageSlider`): when the API answers "Slider not found" (or an invalid slider id),
  the slider list is re-fetched so the page matches the server instead of keeping a row that can never be deleted.
- Root cause of the error was server-side (20-minute role-less slider cache that was never flushed); fixed in
  `durable-backend` (see its CHANGELOG). This is only the safety net.

## v2.0.1 - Category Control: edit + delete now usable

### Root cause: edit / delete buttons were invisible
- Edit and delete were already in `category.jsx`, but only the enable/disable button showed. The action cell is
  `col textTrunc ... btn-group`; `.textTrunc` (`display:-webkit-box`, 1-line clamp, `overflow:hidden`) overrides
  Bootstrap's `.btn-group` because `legacy.css` loads **after** Bootstrap in this app (the CRA app imported it
  before, so it worked there). The buttons stacked and every button after the first was clipped.
- `styles/admin.css`: `.textTrunc.btn-group { display:inline-flex; overflow:visible }`. This also restores the
  hidden action buttons on the other pages that use the same cell: Cables, Network, Education, Electricity, Biller,
  Manage products, CG wallet, Blacklist, Sliders, Converter.

### Category Control
- Split the 500-line page into `features/Category/` (`CategoryTable`, `CategoryRow`, `CreateCategoryModal`,
  `AddBillerModal`, `EditCategoryModal`, `DeleteCategoryModal`, `OptionGrid`, `constants`, `utils`).
  `views/app/controls/category.jsx` is now just the page shell (permissions, bulk enable/disable, one modal at a time).
- **Edit**: rename + status in one modal, with a live "Saved as: ..." preview that mirrors the backend rules. Only the
  changed fields are sent (the old code posted the whole populated row). Save is disabled until something changed.
- **Delete**: type-the-name confirmation (delete cascades to plans / prices), clear warning text, modal closes only on
  success. Enable/disable toggle also sends just `{ enabler }`.
- Modals are mounted only while open, so forms always start clean (removes the reset/"submit flag" effects).
- Fixes: S/N now continues across pages (was 1-10 on every page); rows keyed by `_id`; page range change resets to
  page 1; deleting the last item on a page steps back instead of showing an empty page; "Add biller" no longer
  submits the whole category (was sending a populated object as `biller`) and greys out billers already on the list.

### Data layer (tiny)
- `Actions/ProviderAction.js`: `manageCategory` now returns `true` / `false` so callers can close dialogs on success only.
- `Reducer/ProviderReducer.js`: `DELETE_CATEGORY` also removes the item from `mainSearch` (it stayed visible while searching).

### Needs the matching `durable-backend` update (see its CHANGELOG)
- Rename is display-name only; delete is blocked while users hold balance and cleans up references.

## v2.0.0 – Next.js + glass makeover (from the CRA `superadmin`)

### Core (not touched)
- `durable-backend`: no changes.
- `src/Data/**` (actions, reducers, context, action types, config): same logic. Only import paths were rewritten
  to the `@/` alias, plus one compatibility edit below.
- Every URL still resolves exactly as before (`/users/profile/:id`, `/controls/data/:id`, `/wallets/...`). The old
  `PageRender` naming rules were ported 1:1 into `config/routes.js` (`resolvePageName`).

### Compatibility edits (needed for "latest" packages)
- `src/Data/Store.js`: `legacy_createStore` + named `{ thunk }` (identical to the user app). Redux 5 / redux-thunk 3
  no longer have the old default export.
- `features/Transactions/index.jsx`: the 3 `useReactToPrint` calls also pass `contentRef` (react-to-print v3).
- `lib/router.js`: react-router replacement now also carries `navigate(path, { state })` / `useLocation().state`
  (sessionStorage, keyed by destination path). The admin uses it for user -> wallet / purchase / profile hand-offs;
  the user app's version dropped it.

### Logic / UX fixes
- Opening a logged-in page while signed out (bookmark, refresh with an expired token) now goes to
  `/login?next=<page>`, and login returns there. Previously it showed the 404 page.
- No more flash of login / 404 while a stored token is being verified (`BootContext`, set after `loadUser`).
- Dashboard: removed a stray `;` that rendered under the stat cards (`views/app/dashboard.jsx`).
- Sidebar items still come from `sidebarList` in the context, so the white-label `show` rules are unchanged.
- Idle auto-logout kept at 30 minutes. Success / error dialogs keep the old behaviour.
- Back-office is now `noindex`.

### UI (glassmorphism, responsive)
- New `styles/admin.css` on top of the shared theme: aurora background, frosted sidebar / top bar / bottom bar /
  dialogs / cards / calendar, gradient primary buttons, brand sheen on the dashboard stat cards, solid fallback when
  `backdrop-filter` is unsupported, reduced-motion respected.
- New shell: grouped, collapsible desktop sidebar (Overview / Manage / Updates); phone bottom tabs
  (Home, Users, Sales, Wallet) + a "More" sheet for the other ~10 sections; top bar with greeting, bell, avatar.
- Sign-in / activate / forgot-password share one split glass layout (`components/layout/AuthLayout.jsx`).
- Phones: dialogs become bottom sheets, inputs are 16px (no iOS zoom on focus), 42px touch targets, wide content
  cannot push the page sideways, safe-area insets respected.

### Cost / latency
- Per-route code splitting (87 pages load on demand) instead of one CRA bundle.
- Identical in-flight GET requests are shared (`lib/http.js`). No response caching in the admin, so edits are always fresh.
- Dropped: jquery, bootstrap JS, aos, reactstrap, react-document-meta, react18-otp-input, tailwind build step
  (the ~80 `tw-*` utilities the pages use live in `styles/tw.css`), the success/error GIFs and unused images.
- Images moved to `public/assets` with ASCII file names.

### Packages
- All dependencies are `latest` (see `package.json`); `legacy-peer-deps` is on, as in the user app.
- Not carried over: CRA tooling, testing-library, `react-monnify` (was commented out).

### Verification
- All 183 source files parse; all 771 `@/` imports resolve; no `react-router-dom` / `reactstrap` / jquery left.
- Not yet run: this environment had no network, so `npm install`, `next build` and a browser pass still need to be done.
