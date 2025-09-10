# plugin-scaffolder-backend-module-gitlab-user-validation

The purpose of this repository is to provide an end to end process for creating and onboarding a scaffolder backend module plugin to Red Hat Developer Hub 1.7.

The plugin in this repository accepts a _repository URL_ and a GitLab _personal access token_. The plugin validates whether the user (extracted from the token) is a member of the group that owns the repository.

## Prerequisites
* **Red Hat Developer Hub Version**: 1.7.0
* **Node.js**: ~20.x
* **Yarn**: ~4.x
* Access to a container registry that will host the plugin's image.

## Setting Up a Development Environment

1. Install Red Hat Develper Hub CLI -
```
npm install -g @red-hat-developer-hub/cli
```

2. Install Backstage CLI -
```
npm install -g @backstage/cli 
```

3. Scaffold a new plugin project (you can name it something like `rhdh-plugin-dev`). Once created, change directory into the project directory -
```
npx @backstage/create-app@latest
```

4. Scaffold a new scaffolder backend module plugin. Inside the project directory, run -
```
yarn backstage-cli new
```

5. When prompted 'What do you want to create?', choose `scaffolder-backend-module`. Afterwards, Enter a name for your module, e.g. `gitlab-group-validator`.

## Creating The Plugin

1. Copy the files at `actions/` to `<your-project-name>/plugins/<your-plugin-name>/src/actions/` in order to create the described above plugin.

2. From the project's directory, run -
```
yarn tsc
```

3. Build the plugin. From the plugin's directory, run -
```
yarn build
```

4. Create the dynamic plugin image. From the project's directory, run -
```
npx -y @red-hat-developer-hub/cli plugin package --tag <IMAGE REGISTRY>/<REPOSITORY>/gitlab-group-validator:latest
```

5. Push the plugin's image into an image registry, run -
```
podman push <IMAGE REGISTRY>/<REPOSITORY>/gitlab-group-validator:latest
```

## Deploying The Plugin

Add the plugin configuration into your dynamic-plugins configmap. For example -
```
plugins:
  - package: oci://docker.io/mkotelni/gitlab-group-validator:latest!internal-plugin-scaffolder-backend-module-gitlab-group-validator
    disabled: false
```

**NOTE**: The exact configuration is printed as an output for the `red-hat-developer-huc/cli` command.

## Using The Plugin

1. In your Red Hat Developer Hub instance, import the template at `./templates`.

2. Run the template, provide a repository URL and a token to a user which is **not** a member in the group that owns the repository -

![](./images/no-access-template.png)

![](./images/deny-message-template.png)

3. Run the template, provide a repository URL and a token to a user which is a member in the group that owns the repository -

![](./images/success-message-template.png)
