# UI consistency

- For new or updated business pages, follow `src/components/modules/compliance/DataPurposeReviewView.tsx` as the UI reference, especially its create, edit, and detail views.
- Reuse its breadcrumb navigation, separate title card, white bordered content card, section headings with blue markers, 14px field labels, 36px controls, selected-node chips, bordered tables with pale gray headers, and footer actions.
- Use readable text and badges for detail views. Keep create and edit layouts consistent.
- Styling changes must preserve existing business fields, options, validation, and behavior unless the user explicitly requests functional changes.
- Provide an updated local preview after changes. Ask for user confirmation before publishing changes to GitHub.
