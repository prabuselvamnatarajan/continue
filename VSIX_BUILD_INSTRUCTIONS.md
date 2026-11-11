# How to Generate the Continue VSIX File

Since you have already cloned the repository on your local system, you can follow these steps to build the `.vsix` file for the Continue VS Code extension:

## Prerequisites

1. Ensure you have **Node.js** version `20.20.1` installed (you can check with `node -v`). If you use `nvm`, simply run `nvm use` in the root of the repository to switch to the correct version.
2. Ensure you have **npm** installed (comes with Node.js).

## Step-by-Step Instructions

1. **Open your terminal** and navigate to the root directory of your cloned `continue` repository.
2. **Run the installation script.** This script installs dependencies for all sub-packages, builds the GUI, and packages the `.vsix` file automatically:

   ```bash
   # On macOS or Linux:
   ./scripts/install-dependencies.sh

   # On Windows (PowerShell):
   ./scripts/install-dependencies.ps1
   ```

   *Alternatively*, if you don't want to run the full install script, you can run the packaging command directly in the `extensions/vscode` folder (assuming you have already installed dependencies across the repo):

   ```bash
   cd extensions/vscode
   npm install
   npm run package
   ```

3. **Locate the `.vsix` file.** After the build process finishes, the `.vsix` file will be generated in the `extensions/vscode/build/` directory (e.g., `continue-{VERSION}.vsix`).

4. **Install the Extension in VS Code:**
   - Open VS Code.
   - Go to the **Extensions** view (`Ctrl+Shift+X` or `Cmd+Shift+X`).
   - Click the **...** (Views and More Actions) menu in the top right of the Extensions panel.
   - Select **Install from VSIX...**
   - Navigate to the `extensions/vscode/build/` directory in your clone and select the newly generated `.vsix` file.

That's it! The Continue extension will now be installed and ready to use in your local VS Code environment.