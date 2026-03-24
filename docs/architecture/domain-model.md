# Domain model (summary)

Core aggregates:

- **Identity & access:** `User`, sessions/refresh tokens, `Role`, `Permission`, `UserRole` — customers and admin staff with RBAC.
- **Customer:** `CustomerProfile`, `ChildProfile` — parent-operated; minimal child PII.
- **Assets:** `Asset`, `UploadSession` — presigned uploads, MIME/size validation, secure URLs.
- **Story system:** `StoryTemplate`, `StoryTemplateVersion`, `StoryPageTemplate`, `SceneMaster`, `StoryTheme` — versioned, draft/published/archived, age buckets.
- **Character:** `CharacterProfile`, `CharacterPreview`, `CharacterSelection` — full-body hero, selectable previews, appearance metadata.
- **Book:** `BookProject`, `BookPreview`, `RenderJob`, `RenderArtifact`, `PdfArtifact` — ties template + child + selections to renders.
- **Commerce:** `Order`, `OrderItem`, `Payment`, `PaymentEvent`, `PricingSnapshot`, optional `Coupon`, `Refund` stub.
- **Fulfillment:** `PrintJob`, `ShipmentTracking` stub.
- **Platform:** `IntegrationSecret` (encrypted), `SiteSetting`, `FeatureFlag`, `AuditLog`, `WebhookEvent`, `NotificationLog`, `JobExecutionLog`.

Relationships follow: Customer 1—* Order; Order 1—1 BookProject; BookProject *—* RenderJob; StoryTemplate *—* BookProject; etc. Full ERD is expanded alongside the Prisma schema in Phase 3+.
