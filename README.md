# fldsk

fldsk is a React support-ticket dashboard for multiple organizations. It is a frontend-only production-style simulation: the UI calls HTTP endpoints, MSW intercepts them in the browser, and a persistent mock database applies authentication, permissions, organization scope, validation, loading delay, and API errors.

Deployed Link: [motd-swart.vercel.app](motd-swart.vercel.app)

## How to install and run the project

### Prerequisites

- Node.js 20 or newer
- npm

### Run locally

```bash
npm install
npm run dev
```

Open the Vite URL printed in the terminal, normally `http://localhost:5173`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the application with MSW enabled. |
| `npm run build` | Type-check and create a production bundle. |
| `npm run preview` | Preview the production bundle; MSW remains enabled by default. |
| `npm run lint` | Run ESLint. |

MSW starts before React renders. It serves the browser-side `/api/*` endpoints from a persistent local mock database. To prepare for a future real backend, `VITE_API_MODE=real` skips the MSW startup; an API server and base-URL configuration would then be required.

## How to test different users and organizations

Open `/session` to start. The page loads the demo users from `GET /api/demo/users`, groups them by organization, and lets you select an account. Selecting a user calls `POST /api/session/login`, which returns a simulated bearer token and the initial workspace selection.

The header user picker uses the same login flow, so roles can also be switched without returning to `/session`.

### Seeded organizations

| Organization | Plan | Example members |
| --- | --- | --- |
| Himal Tech | Enterprise | Organization Admin, Team Lead, Agents |
| Everest Digital | Growth | Team Lead, Agents |
| KTM Innovations | Growth | Organization Admin, Agents |

### Seeded roles

| Role | Scope | What to verify |
| --- | --- | --- |
| Super Admin | All organizations | Can select an organization, manage permissions, manage organizations, staff, and tickets. |
| Auditor | All organizations | Can view permitted data but cannot perform management actions. |
| Organization Admin | One organization | Can manage tickets and staff only in their organization. |
| Team Lead | One organization | Can manage allowed ticket work and view analytics in their organization. |
| Agent | One organization | Can access only assigned tickets, subject to the current permission matrix. |

### Suggested acceptance checks

- Sign in as **Sagar Shrestha** (Super Admin). The organization picker should show all three organizations. Switch the active organization and verify tickets, analytics, and organization context change with it.
- Sign in as an organization-level user and manually enter another organization’s detail URL. The application should show a restricted-access state.
- Sign in as an Agent and open Tickets. Only assigned tickets should appear.
- Use an authorized Organization Admin to add staff, then edit a ticket and assign the new active staff member.
- Sign in as Super Admin, create an organization, edit it from its detail page, then delete it. Deletion also removes its mock staff and tickets.
- Use **Reset demo** as Super Admin to restore the original users, organizations, tickets, permissions, and sessions.

```mermaid
flowchart LR
    Session[Session page] --> Login[Mock login API]
    Login --> Role{Platform or organization user?}
    Role -->|Platform| PickOrg[Select active organization]
    Role -->|Organization| MemberOrg[Use membership organization]
    PickOrg --> Scope[Effective organization scope]
    MemberOrg --> Scope
    Scope --> App[Protected app routes]
```

## How permissions are stored and updated

Default permissions are seeded in `src/mocks/data.ts`. MSW persists the live permission matrix together with users, tickets, organizations, and sessions in browser `localStorage` under `field-desk-mock-db`.

The Permissions page is available to Super Admins. Each change calls `PUT /api/permissions`. MSW updates the authoritative mock database, and the client updates its cached permission matrix immediately. As a result, the change affects future API responses and visible UI without requiring a browser refresh.

Permissions are independent capabilities, including ticket view/create/edit/assign/delete, staff view/manage, organization view/manage, analytics view, and permission management. This allows combinations such as “edit tickets but do not assign or delete tickets.”

Organization scope is always checked separately. Changing a permission cannot let an organization-level user access another organization’s data.

### Frontend permission flow

The frontend uses the permission matrix from `usePermissionStore` together with the current session user from `useSessionStore`. `useAuthContext` combines those values into the user, selected organization, effective organization scope, and permission matrix required by each screen.

The UI uses shared helpers from `src/utils/auth.ts` rather than fixed role-name checks:

- `hasAccess` controls capability-level UI, including sidebar links, action buttons, ticket form fields, and management controls.
- `canViewOrganization`, `canManageOrganization`, `canViewStaff`, and `canManageStaff` combine a permission with organization membership.
- `canViewTicket` and `canModifyTicket` add the assigned-ticket rule for Agents and independently evaluate edit, assign, and delete actions.

When a Super Admin changes a permission, the page sends the mutation to the mock API, updates the client permission cache, and invalidates dependent protected queries. React rerenders all subscribers immediately, so the visible navigation, route guards, controls, and fields reflect the new matrix without reloading the page.

```mermaid
flowchart LR
    Store[Zustand permission cache] --> Context[useAuthContext]
    Session[Zustand session user and selected organization] --> Context
    Context --> Helpers[Shared access helpers]
    Helpers --> Nav[Sidebar navigation]
    Helpers --> Routes[Route restricted states]
    Helpers --> Controls[Buttons and form fields]
    Update[Permission page mutation] --> API[PUT /api/permissions]
    API --> Store
    Store --> Context
```

```mermaid
flowchart TD
    Request[Protected API request] --> Token{Valid bearer token?}
    Token -->|No| Unauthorized[401]
    Token -->|Yes| Scope{Organization scope allowed?}
    Scope -->|No| Forbidden[403]
    Scope -->|Yes| Permission{Required permission enabled?}
    Permission -->|No| Forbidden
    Permission -->|Yes| TicketRule{Assigned-ticket rule applies?}
    TicketRule -->|Fails| Forbidden
    TicketRule -->|Passes or not applicable| Result[Return or mutate data]
```

The session context intentionally has two organization values:

- `selectedOrgId`: the workspace chosen by a platform user.
- `orgId`: the effective scope used by requests. It is the selected workspace for platform users and the membership organization for organization-level users.

## Important technical decisions

### HTTP-shaped frontend architecture

Components do not read or mutate seed arrays directly. They use typed API functions in `src/api/`, which call `fetch('/api/*')`. MSW intercepts those requests and implements the mock REST API in `src/mocks/handlers.ts`.

```mermaid
flowchart LR
    UI[React UI] --> Query[TanStack Query]
    Query --> Client[Typed API client]
    Client --> Fetch[fetch /api/*]
    Fetch --> MSW[MSW worker]
    MSW --> Handlers[Authenticated handlers]
    Handlers --> DB[localStorage mock database]
```

This preserves a clean replacement path for a real backend: the React pages can keep their query and mutation flows while MSW startup is disabled and the client is pointed at a server.

### State ownership

| State | Owner | Reason |
| --- | --- | --- |
| Access token, active user, selected organization | Zustand session store | Client-only session context shared by routes. |
| Permission UI cache | Zustand permission store | Fast UI updates after a permission mutation. |
| Users, staff, organizations, tickets, analytics | MSW database + TanStack Query | Server-like data, request caching, loading states, mutation invalidation. |
| Form and dialog fields | Local component state | Temporary state needed only by the active screen. |

### Centralized policy rules

Shared helpers in `src/utils/auth.ts` express organization scope, ticket visibility, assignment constraints, and independent action permissions. MSW handlers apply those rules before returning or mutating protected resources. Client-side checks are retained only to hide unavailable routes and controls; the handlers remain the simulated authority.

### Persistent mock database and loading states

MSW seeds its database on first use and persists it in `localStorage`. Every handler applies a short artificial delay so React Query loading states are visible. API handlers also return realistic `400`, `401`, `403`, `404`, and `409` errors.

## Known limitations or features omitted due to time

- MSW is a browser-side simulation, not real server-side security. A real backend must enforce authentication, authorization, validation, auditing, and tenant isolation independently.
- The demo-user endpoint is public so the session-selection screen can work. A production app would use a real login, SSO, or identity provider.
- `localStorage` persistence is per browser profile and is unsuitable for sensitive data, collaboration, or multi-device synchronization.
- Staff management supports add, edit, and active/inactive status only. Invitations, email delivery, profile images, password management, and account recovery are omitted.
- Organization deletion removes its mock staff and tickets with no undo or audit history.
- There is no real-time collaboration, conflict resolution, notifications, file attachments, comments, ticket history etc.
- Automated tests are not included. 
