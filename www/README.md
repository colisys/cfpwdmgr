# Client-side code

This directory contains the client-side code for the application. It's a Vue 3 project, with a single-page application structure. The code is organized into several directories.

We choose Framework7 for the UI components, because it's a lightweight, modular framework that provides a wide range of UI components and features, and it gives the end-user a native feel.

All pages under `src/pages`, where Framework7 will use builtin router under `src/js/routes.ts` to jump between pages.

The `src/js` directory contains the JavaScript code for the application. It's organized into several files, each of which contains code for a specific feature or functionality.

The `src/js/app.js` file is the main entry point for the application. It initializes the Vue app and sets up bind neccessary componets.

The `src/components/app.vue` file is the actual Framework7 app component, which is used to render the entire application.
