# Render pipeline

Stages (persisted per `BookProject` / `RenderJob`):

1. `PHOTO_QC`
2. `APPEARANCE_EXTRACTION`
3. `HERO_PREVIEW_GENERATION`
4. `HERO_SELECTION` (user or system)
5. `BOOK_PREVIEW_GENERATION`
6. `PAYMENT_CONFIRMED`
7. `FINAL_RENDER`
8. `PDF_ASSEMBLY`
9. `PRINT_SUBMISSION`
10. `CUSTOMER_NOTIFICATION`

Each stage:

- Has **status**, **attempts**, **last error**, **artifacts** (references to storage).
- Is **idempotent** on retry; workers use deterministic keys where possible.
- Emits **audit** and **job execution logs** for admin.

`BookRenderer` abstraction supports **preview**, **final**, and **pdf** modes using template pages, placeholders, scene masters, and selected character previews — no hardcoded story text in UI components.
