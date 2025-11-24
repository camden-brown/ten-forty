# Ten Fourty

An Nx monorepo with Angular 21 frontend and NestJS backend for interactive 3D globe visualization.

## Project Structure

```
ten-forty/
├── apps/
│   ├── frontend/          # Angular 21 application
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── d3-globe/           # D3.js globe component
│   │   │   │   └── mapbox-globe/       # Mapbox GL JS globe component
│   │   │   └── environments/
│   │   └── project.json
│   └── backend/           # NestJS application
│       ├── src/
│       └── project.json
├── nx.json                # Nx workspace configuration
└── package.json
```

## Development Servers

### Start Frontend Only
```bash
npm start
# or
npx nx serve frontend
```
Frontend will be available at `http://localhost:4200/`

### Start Backend Only
```bash
npm run start:backend
# or
npx nx serve backend
```
Backend will be available at `http://localhost:3000/`

### Start Both Applications
```bash
npm run start:all
```

This runs both frontend and backend in parallel.

## Building

### Build Frontend
```bash
npm run build
# or
npx nx build frontend
```

### Build Backend
```bash
npm run build:backend
# or
npx nx build backend
```

### Build Both Applications
```bash
npm run build:all
```

Build artifacts will be stored in the `dist/` directory.

## Running Tests

### Test Frontend
```bash
npm test
# or
npx nx test frontend
```

### Test All Projects
```bash
npm run test:all
```

## Environment Configuration

The frontend uses environment files for configuration (e.g., Mapbox API token):

- `apps/frontend/src/environments/environment.ts` - Development environment
- `apps/frontend/src/environments/environment.prod.ts` - Production environment

**Note:** Environment files are gitignored. Copy from examples and add your own API keys.

## Backend API

The NestJS backend provides the following endpoints:

- `GET /` - Hello message
- `GET /health` - Health check endpoint

CORS is enabled for `http://localhost:4200` by default.

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
