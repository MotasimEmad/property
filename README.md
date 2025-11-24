## Description
5ynd Modules

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

# Folder Structure

This NestJS application follows a well-organized folder structure to maintain modularity, scalability, and maintainability. Below is an overview of the key folders and their purposes:

## 1. `common/`
This folder contains components that are shared across multiple modules and are fundamental to the application's structure. It includes:

- **Decorators**: Custom decorators for routes, parameters, or other features.
- **Filters**: Global or specific filters for handling exceptions and errors.
- **Guards**: Authorization guards to protect routes based on roles or permissions.
- **Interceptors**: Interceptors for logging, transformation, or other middleware-like tasks.
- **Pipes**: Pipes for transforming or validating incoming data.

## 2. `config/`
This folder is used for storing configuration files that manage different environments and settings. It includes:

- **Environment Configurations**: Separate files for development, production, and testing environments.
- **App Configuration**: General application settings like database connections, API keys, and other environment variables.

## 3. `modules/`
This is the core folder of the application, containing feature-specific modules. Each module encapsulates related components to ensure a clear separation of concerns and modular design. Typically, a module includes:

- **Controllers**: Handle incoming requests and return responses.
- **Services**: Business logic and interaction with the database.
- **DTOs**: Data Transfer Objects for validation and transformation.
- **Entities**: Database models representing the data structure.

## 4. `shared/`
This folder includes modules or services that are used across multiple features of the application. The shared components ensure reusability and prevent duplication of common functionalities.

## 5. `utils/`
This folder contains utility functions and helper methods that can be used throughout the application. These functions typically include common operations like:

- **Data Formatting**: Formatting dates, numbers, or strings.
- **Calculations**: Mathematical or business logic operations.
- **Helper Methods**: Reusable logic that doesn’t fit into a specific module.

## 6. `assets/`
This folder stores static assets such as images, icons, fonts, and other media files. Keeping these files in a dedicated directory ensures better project organization and easier management.

By following this structured approach, the application remains maintainable, scalable, and easy to navigate.

