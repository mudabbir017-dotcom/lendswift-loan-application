# LendSwift – Multi-step loan application

React 18 + React Hook Form + Zod + Tailwind + react-dropzone + react-signature-canvas.

    npm install
    npm run dev        # http://localhost:5173
    npm test           # Vitest unit tests (Verhoeff, PAN, EMI)
    npm run test:e2e   # Cypress (start `npm run dev` first)
    npm run lint

Architecture: `src/config/steps.js` is the step registry (fields, conditional `show`, `check`, `active`).
`src/schemas/schemaFactory.js` builds a Zod schema for any step from the whole form state, so cross-step rules apply.
Auto-save: `useAutoSave` (debounced 30 s, AES-256-GCM, 72 h TTL) and `useFormPersistence` (resume / start fresh, corruption check).
