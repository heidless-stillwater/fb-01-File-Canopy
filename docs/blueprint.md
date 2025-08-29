# **App Name**: File Canopy

## Core Features:

- File Upload: Upload files from the user's device to the web app.
- File Download: Download files from the web app to the user's device.
- File Deletion: Delete files from the web app's storage.
- File Listing: List all the files with basic metadata and thumbnail preview (where applicable) on the home page.
- Conditional Rendering: Implement conditional rendering on the client-side to prevent hydration errors.
- AI File Description: Generates a descriptive name for any uploaded file by inspecting the contents and using that to formulate the file name. Uses a Large Language Model as a tool to formulate a useful description, and falls back to the original name if unsuccessful.

## Style Guidelines:

- Primary color: Soft Blue (#64B5F6) to evoke a sense of trust and reliability.
- Background color: Light gray (#F0F4F8), a very desaturated shade of the primary color, providing a clean, neutral backdrop.
- Accent color: Muted Green (#81C784), slightly different in hue, to indicate successful file operations.
- Body and headline font: 'Inter' (sans-serif) for a clean, modern, and easily readable interface.
- Use minimalist, outline-style icons for file actions (upload, download, delete).
- A clean and intuitive layout with a focus on ease of use. Files are listed in a grid or list format, with prominent action buttons.
- Subtle animations for file uploads and downloads to provide user feedback.