# VueJS-with-Vite

This template should help get you started developing with Vue 3 in Vite.

## Base Requirements

Before starting, ensure you have the following installed:

* Node.js (version 14 or higher)
* npm (version 6 or higher)

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur) + [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin).

## Environment Variables Setup

Please set up your `.env` file with all the variables specified in the `.env.example` file. This is crucial for the project to function correctly.

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

### Deployment to GitHub Pages

This project is configured to automatically deploy to GitHub Pages using GitHub Actions.

1. Push your changes to the `main` branch
2. The GitHub Actions workflow will build and deploy the app to the `gh-pages` branch
3. Your app will be available at `https://yourusername.github.io/rrf-chatui/`

**Important**: Make sure to add your OpenAI API key as a repository secret named `VITE_OPENAI_API_KEY` in your GitHub repository settings.
